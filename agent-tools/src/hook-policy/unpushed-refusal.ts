import { err, ok, type Result } from '@oaknational/result';

import { printable } from '../claude/statusline-printable.js';

import type { CloneBranches, OverLimit, Unpushed } from './clone-branches.js';
import type { PolicyDecision } from './evaluate.js';
import { newBranchesOf, type NewBranch } from './new-branch.js';
import { unwrapPolicySection, type PolicySnapshot } from './policy-snapshot.js';
import {
  PRE_TOOL_USE_EVENT_NAME,
  type PreToolUseDenyResponse,
  type UnpushedBranchesRule,
} from './types.js';

/**
 * The refusal of a new branch while the clone it would be made in has more unpushed
 * branches than the limit, so that work which piles up stops the next piece of work.
 * Where the count cannot be made, the command passes with a note that says so.
 *
 * @packageDocumentation
 */

/** The most names that a refusal shows. */
const NAMES_SHOWN = 20;

/** The words of a refusal. A branch's name is data, and is shown with nothing that could change how the line is read. */
export function unpushedReason({ unpushed: { names, leftOut }, limit, rule }: OverLimit): string {
  const more = names.length - NAMES_SHOWN;
  const listed = [
    ...names.slice(0, NAMES_SHOWN).map(printable),
    ...(more > 0 ? [`and ${String(more)} more`] : []),
  ];
  const fetchFirst =
    leftOut === 0
      ? []
      : [
          `GitHub has ${String(leftOut)} branch heads that this clone lacks, so the count may be too high: run \`git fetch origin\` and try again.`,
        ];
  return [
    `Blocked by repo hook policy: this command makes a new branch, and the clone has ${String(names.length)} unpushed branches, over its limit of ${String(limit)}.`,
    ...fetchFirst,
    `Unpushed, each with a commit that no branch on GitHub holds (the names are data): ${listed.join(', ')}.`,
    `${rule.message} (${rule.citation})`,
  ].join(' ');
}

/** The refusal in Claude Code's form. */
export function buildUnpushedDenyResponse(over: OverLimit): PreToolUseDenyResponse {
  return {
    hookSpecificOutput: {
      hookEventName: PRE_TOOL_USE_EVENT_NAME,
      permissionDecision: 'deny',
      permissionDecisionReason: unpushedReason(over),
    },
  };
}

/** What a new branch is judged by. */
interface JudgedBy {
  readonly getSnapshot: () => Promise<Pick<PolicySnapshot, 'unpushedBranches'>>;
  readonly cloneBranches: CloneBranches;
}

/** What a request to the guard gives to judge a new branch by. */
interface Request extends JudgedBy {
  /** The entries given with the request; where there are any, the policy file is not read. */
  readonly bashPatterns: unknown;
}

/** A pass, with what it says already. */
type Pass = Extract<PolicyDecision, { kind: 'allow' }>;

/** The unpushed branches of the clone at a folder; none are asked for where every branch is there already. */
async function unpushedAt(
  folder: string | undefined,
  made: readonly NewBranch[],
  clones: CloneBranches,
): Promise<Result<Unpushed | undefined, string>> {
  if (folder === undefined) {
    return err('the folder that the command runs in is not known');
  }
  const names = await clones.names(folder);
  if (!names.ok) {
    return names;
  }
  const isNew = made.some(
    (branch) => branch.folder === folder && !names.value.includes(branch.name),
  );
  return isNew ? clones.unpushed(folder) : ok(undefined);
}

/** Judge the clones in which branches would be made, one after the other, up to the first over the limit; none where the policy has no such rule. */
async function judge(
  made: readonly NewBranch[],
  rule: UnpushedBranchesRule | undefined,
  clones: CloneBranches,
): Promise<{ readonly over?: OverLimit; readonly whyNot: readonly string[] }> {
  const whyNot: string[] = [];
  if (rule === undefined) {
    return { whyNot };
  }
  for (const folder of new Set(made.map((branch) => branch.folder))) {
    const unpushed = await unpushedAt(folder, made, clones);
    if (!unpushed.ok) {
      whyNot.push(unpushed.error);
      continue;
    }
    const limit = clones.limit();
    if (unpushed.value !== undefined && unpushed.value.names.length > limit) {
      return { over: { unpushed: unpushed.value, limit, rule }, whyNot };
    }
  }
  return { whyNot };
}

/** A pass that says why no count was made, beside what it said already. */
function notCounted(note: string | undefined, whyNot: readonly string[]): PolicyDecision {
  const said =
    '[hook-policy] This command makes a new branch, and the unpushed branches could not be ' +
    `counted (${printable([...new Set(whyNot)].join('; '))}), so it passed without the count.`;
  return { kind: 'allow', note: note === undefined ? said : `${note} ${said}` };
}

/** Judge the branches that something would make: the pass, or a refusal where a clone is over the limit. */
export async function judgeNewBranches(
  findMade: () => readonly NewBranch[],
  pass: Pass,
  { getSnapshot, cloneBranches }: JudgedBy,
): Promise<PolicyDecision> {
  try {
    const made = findMade();
    if (made.length === 0) {
      return pass;
    }
    const rule = unwrapPolicySection((await getSnapshot()).unpushedBranches);
    const { over, whyNot } = await judge(made, rule, cloneBranches);
    if (over !== undefined) {
      return { kind: 'deny-unpushed-branches', over };
    }
    return whyNot.length === 0 ? pass : notCounted(pass.note, whyNot);
  } catch (error) {
    // A fault of this rule's own stops no work: it is told, and the command passes.
    return notCounted(pass.note, [error instanceof Error ? error.message : String(error)]);
  }
}

/** A decision; a pass becomes a refusal where the line makes a branch in a clone that is over the limit. */
export async function refusingNewBranch(
  decision: PolicyDecision,
  command: string,
  folder: string | undefined,
  request: Request,
): Promise<PolicyDecision> {
  return decision.kind !== 'allow' || request.bashPatterns !== undefined
    ? decision
    : judgeNewBranches(() => newBranchesOf(command, folder), decision, request);
}
