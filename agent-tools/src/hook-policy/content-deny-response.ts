import type { ProtectedFinding } from './protected-list.js';
import {
  PRE_TOOL_USE_EVENT_NAME,
  type PreToolUseDenyResponse,
  type ProtectedFiles,
} from './types.js';

/**
 * Deny-payload construction for the PreToolUse content guard.
 *
 * Kept separate from the dispatcher (`dispatcher.ts`, the stdin/stdout/policy-load
 * orchestration) and the renderer (`claude-renderer.ts`, the decision-to-bytes
 * surface) so message framing is a cohesive concern of its own. The Bash
 * guard has its own builder in `blocked-patterns.ts`; the two are deliberately
 * not unified — they have independent threat models and distinct reason strings.
 *
 * @packageDocumentation
 */

/**
 * Discriminated input for the content guard's deny-message builder. The
 * variants produce deliberately different framings:
 * - `owner-marker` — the path-agnostic owner-approval marker, which only the
 *   project owner may author; the message states that permission fact;
 * - `concept` — a path-scoped doctrine block group; the message names the
 *   concept and carries the citation plus the positive reappraisal direction,
 *   so it frames a concept to reappraise rather than a word to rephrase;
 * - `protected-file` — a file that no subagent changes; the message names the
 *   file and says what the subagent does instead, or, where the file's place
 *   cannot be told, says that and how to name it; where a search would give the
 *   file to an edit, it gives the search that leaves the listed places out.
 *
 * The discriminant makes the branch total and type-checked: no string-sniffing
 * and no `unknown` are needed to decide which framing applies.
 *
 * Intentionally NOT schema-derived: this is an internal builder argument
 * composed in-process from already-validated policy data, not a value parsed
 * from a trust boundary, so it has no runtime-validation surface to flow from.
 */
export type ContentDenyInput =
  | { readonly kind: 'owner-marker'; readonly pattern: string }
  | {
      readonly kind: 'concept';
      readonly pattern: string;
      readonly concept: string;
      readonly citation: string;
      readonly reappraisal?: string;
    }
  | {
      readonly kind: 'protected-file';
      readonly finding: ProtectedFinding;
      readonly files: ProtectedFiles;
    };

/**
 * The default reappraisal direction surfaced when a concept group has no
 * `reappraisal` of its own. The load-time schema leaves `reappraisal` optional
 * so a missing value never fails the guard closed; the
 * `validate-policy-reappraisal` repo validator enforces presence at
 * commit-time, so this default is a safety net, not the intended path.
 */
const DEFAULT_REAPPRAISAL =
  'Step back and reappraise the concept this fingerprint signals before proceeding.';

/**
 * Build the concept-frame deny reason: it names the concept the matched pattern
 * is a fingerprint of, carries the positive reappraisal direction, states that
 * the firing is information about the concept and not the wording, and ends
 * with the doctrinal citation.
 */
function buildConceptReason(input: {
  readonly pattern: string;
  readonly concept: string;
  readonly citation: string;
  readonly reappraisal?: string;
}): string {
  const reappraisal = input.reappraisal ?? DEFAULT_REAPPRAISAL;
  return (
    `Blocked by repo hook policy: "${input.pattern}" is a write-time fingerprint of ${input.concept}. ` +
    `${reappraisal} The block signals a concept to reappraise, not a word to rephrase — ` +
    `do not substitute a synonym to bypass it. Citation: ${input.citation}.`
  );
}

/** Build the reason that refuses to edit what a search finds, with a search that leaves the list out. */
function buildSearchReason(name: string, { paths, message, citation }: ProtectedFiles): string {
  const leftOut = paths.map((path) => `':!${path.replace(/\/$/u, '')}'`).join(' ');
  return (
    'Blocked by repo hook policy: this command edits in place the files that a search finds, and ' +
    `the search reaches \`${name}\`, which no subagent changes. Leave the listed places out and run it ` +
    `again, from the top of the checkout: \`git grep -l 'TEXT' -- . ${leftOut}\`. With another ` +
    'search, leave out the same places, start it in a folder that holds none of them, or keep it ' +
    `to the type of file you mean, such as \`*.ts\`. About a listed file that needs the change: ${message} ` +
    `Citation: ${citation}.`
  );
}

/** Build the reason that refuses a subagent's act on a file that it does not change. */
function buildProtectedFileReason(
  input: Extract<ContentDenyInput, { kind: 'protected-file' }>,
): string {
  const { kind, name } = input.finding;
  const { message, citation } = input.files;
  if (kind === 'found') {
    return buildSearchReason(name, input.files);
  }
  if (kind === 'unplaced') {
    return (
      `Blocked by repo hook policy: where \`${name}\` lies cannot be told, so it may be a file ` +
      'that no subagent changes. Name it by its whole path, with no variable, no `~` and no link ' +
      'that leads nowhere. If you cannot, leave it as it is and say so in your final report. ' +
      `Citation: ${citation}.`
    );
  }
  const held = kind === 'held' ? ', which the folder you named holds' : '';
  return `Blocked by repo hook policy: a subagent does not change \`${name}\`${held}. ${message} Citation: ${citation}.`;
}

/**
 * Select the deny reason for the content guard by the input discriminant. An
 * exhaustive switch with a `never` guard makes adding a future `kind` a
 * compile-time error rather than a silent fall-through.
 */
function buildContentDenyReason(input: ContentDenyInput): string {
  switch (input.kind) {
    case 'owner-marker':
      return `Blocked by repo hook policy: content contains the owner-approval marker "${input.pattern}". Only the project owner may author this marker.`;
    case 'concept':
      return buildConceptReason(input);
    case 'protected-file':
      return buildProtectedFileReason(input);
    default: {
      const exhaustive: never = input;
      throw new Error(`Unhandled ContentDenyInput kind: ${JSON.stringify(exhaustive)}`);
    }
  }
}

/**
 * Build the structured deny payload Claude expects for `PreToolUse` content
 * blocks. The framing is selected by the discriminant so the agent receives the
 * response that matches the block: a permission fact for the owner-only marker,
 * what to do instead for a protected file, or a concept to reappraise — with
 * citation and positive direction — for a doctrine block. The concept framing exists because a block that only says
 * "no" leaves the agent to find a synonym and route around it
 * (PDR-044 §Innate immunity, as amended).
 */
export function buildPreToolUseDenyResponse(input: ContentDenyInput): PreToolUseDenyResponse {
  return {
    hookSpecificOutput: {
      hookEventName: PRE_TOOL_USE_EVENT_NAME,
      permissionDecision: 'deny',
      permissionDecisionReason: buildContentDenyReason(input),
    },
  };
}
