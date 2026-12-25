import { claudePolicyRoutes } from '../claude-adapter.js';
import { renderClaudeDecision } from '../claude-renderer.js';
import { dispatchPreToolUse } from '../dispatcher.js';
import { loadPolicySnapshot } from '../policy-snapshot.js';
import { protectedFileTest } from '../protected-files.js';
import type { RepositoryProbe } from '../repository-probe.js';
import { PreToolUseDenyResponseSchema } from '../types.js';
import { posixPath } from './posix-path.js';

/**
 * The guard over a literal policy and a literal layout, for the files that no
 * subagent changes: the primary checkout, a worktree inside it, one beside it,
 * another repository, a folder in no repository, a checkout whose `.git` cannot
 * be read, and links into a protected folder and out of it. No tool is run.
 *
 * @packageDocumentation
 */

export const REPO = '/srv/repo';
const INSIDE = '/srv/repo/.claude/worktrees/lane';
export const BESIDE = '/srv/lane';
export const OTHER = '/srv/other';
export const SCRATCH = '/srv/scratch';
export const UNREADABLE = '/srv/unreadable';
export const CHECKOUTS = [REPO, INSIDE, BESIDE];

const GIT_ENTRIES: ReadonlyMap<string, 'directory' | 'file' | 'unknown'> = new Map([
  [REPO, 'directory'],
  [INSIDE, 'file'],
  [BESIDE, 'file'],
  [OTHER, 'directory'],
  [UNREADABLE, 'unknown'],
]);
const HEAD = 'ref: refs/heads/topic\n';
const TEXTS: ReadonlyMap<string, string> = new Map([
  ['/srv/repo/.git/HEAD', HEAD],
  ['/srv/other/.git/HEAD', HEAD],
  ['/srv/repo/.claude/worktrees/lane/.git', 'gitdir: /srv/repo/.git/worktrees/inside\n'],
  ['/srv/lane/.git', 'gitdir: /srv/repo/.git/worktrees/beside\n'],
  ['/srv/repo/.git/worktrees/inside/HEAD', HEAD],
  ['/srv/repo/.git/worktrees/beside/HEAD', HEAD],
  ['/srv/repo/.git/worktrees/inside/commondir', '../..\n'],
  ['/srv/repo/.git/worktrees/beside/commondir', '../..\n'],
]);
export const LINK_IN = '/srv/scratch/link';
export const LINK_OUT = '/srv/repo/.agent/rules/linked.md';
export const UNPLACED = '/srv/scratch/unplaced.md';
const LINKS: ReadonlyMap<string, string | null> = new Map([
  [LINK_IN, '/srv/repo/.agent/rules'],
  [LINK_OUT, '/srv/repo/docs/x.md'],
  [UNPLACED, null],
]);
/** The paths that are there; all but the links are where they are written. */
const PRESENT: ReadonlySet<string> = new Set([
  ...[...GIT_ENTRIES.keys()].flatMap((top) => [top, `${top}/.git`]),
  '/srv/repo/.agent/rules',
  SCRATCH,
  ...LINKS.keys(),
]);

/** Where a path really is, or `null` when that cannot be told. */
function placeOf(path: string): string | null {
  const at = posixPath(path);
  const target = LINKS.get(at);
  return target === undefined && PRESENT.has(at) ? at : (target ?? null);
}

const probe: RepositoryProbe = {
  gitEntry: (directory) => GIT_ENTRIES.get(posixPath(directory)) ?? 'absent',
  readText: (filePath) => {
    const text = TEXTS.get(posixPath(filePath));
    return text === undefined ? { kind: 'absent' } : { kind: 'text', text };
  },
  realPath: placeOf,
  entryExists: (filePath) => PRESENT.has(posixPath(filePath)),
  sharedFile: () => false,
  identity: placeOf,
  searchableDirectory: () => true,
};

export const SUBAGENT = { agent_id: 'a1b2c3', agent_type: 'implementer' };

/** Each entry of the policy's list below, by a file it covers. */
export const PROTECTED = [
  'AGENTS.md',
  'CLAUDE.md',
  '.agent/practice-core/decision-records/x.md',
  '.agent/directives/x.md',
  '.agent/rules/x.md',
  '.agent/sub-agents/roles.md',
  '.claude/rules/x.md',
  '.agent/skills/domain-craft/testing/references/x.md',
];

/** What the policy below tells a subagent to do instead. */
export const ADVICE = 'Hand the change to the Coordinator.';

const POLICY = JSON.stringify({
  hooks: {
    preToolUse: { blocked_patterns: [] },
    preToolUseContent: {
      blocked_patterns: [],
      protected_files: {
        paths: [
          'AGENTS.md',
          'CLAUDE.md',
          '.agent/practice-core/',
          '.agent/directives/',
          '.agent/rules/',
          '.agent/sub-agents/roles.md',
          '.claude/rules/',
          '.agent/skills/domain-craft/testing/',
        ],
        message: ADVICE,
        citation: 'PDR-003',
      },
    },
  },
});

/** A hook's input, as a harness sends it. */
export interface HookPayload {
  readonly cwd?: string;
  readonly tool_name: string;
  /** A patch program, or the tool's own fields. */
  readonly tool_input:
    | string
    | {
        readonly command?: string;
        readonly file_path?: string;
        readonly content?: string;
        readonly old_string?: string;
        readonly new_string?: string;
      };
  readonly agent_id?: string | number | null;
  readonly agent_type?: string;
}

/** What the guard answered: its exit code, its reasons for a refusal, and its stderr. */
interface GuardAnswer {
  readonly exitCode: number;
  readonly reasons: readonly string[];
  readonly errors: string;
}

function collectInto(texts: string[]) {
  return {
    write(text: string): void {
      texts.push(text);
    },
  };
}

async function* stdinOf(payload: HookPayload): AsyncGenerator<Buffer> {
  yield Buffer.from(JSON.stringify(payload));
}

/** What the guard answers to a call. */
export async function answerTo(payload: HookPayload, policyText = POLICY): Promise<GuardAnswer> {
  const out: string[] = [];
  const errors: string[] = [];
  const { exitCode } = await dispatchPreToolUse(claudePolicyRoutes, renderClaudeDecision, {
    stdin: stdinOf(payload),
    stdout: collectInto(out),
    stderr: collectInto(errors),
    readPriorContent: () => '',
    isInOtherRepository: () => false,
    primaryCheckout: { holds: () => false, defaultBranch: () => 'main' },
    closedRepositories: { names: () => new Set(), hasRemote: () => false },
    findProtected: protectedFileTest(REPO, probe),
    loadSnapshot: (url) => loadPolicySnapshot(url, async () => policyText),
  });
  const reasons = out.map(
    (line) =>
      PreToolUseDenyResponseSchema.parse(JSON.parse(line)).hookSpecificOutput
        .permissionDecisionReason,
  );
  return { exitCode, reasons, errors: errors.join('') };
}

/** The answer to a call that the guard lets through. */
export const PASSED = { exitCode: 0, reasons: [] };
