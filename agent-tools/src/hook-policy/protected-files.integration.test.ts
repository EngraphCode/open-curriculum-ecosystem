import { describe, expect, it } from 'vitest';

import { claudePolicyRoutes } from './claude-adapter.js';
import { renderClaudeDecision } from './claude-renderer.js';
import { dispatchPreToolUse } from './dispatcher.js';
import { loadPolicySnapshot } from './policy-snapshot.js';
import { protectedNameIn } from './protected-files.js';
import type { RepositoryProbe } from './repository-probe.js';
import { posixPath } from './test-helpers/posix-path.js';
import { PreToolUseDenyResponseSchema } from './types.js';

/**
 * The canonical policy against edits of the files that no subagent changes, over
 * a literal layout: the primary checkout, a worktree inside it, one beside it,
 * another repository, a folder in no repository, a checkout whose `.git` cannot
 * be read, and links into a protected folder and out of it. No tool is run.
 */

const REPO = '/srv/repo';
const INSIDE = '/srv/repo/.claude/worktrees/lane';
const BESIDE = '/srv/lane';
const OTHER = '/srv/other';
const SCRATCH = '/srv/scratch';
const UNREADABLE = '/srv/unreadable';
const CHECKOUTS = [REPO, INSIDE, BESIDE];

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
const LINK_IN = '/srv/scratch/link';
const LINK_OUT = '/srv/repo/.agent/rules/linked.md';
const UNPLACED = '/srv/scratch/unplaced.md';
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

const SUBAGENT = { agent_id: 'a1b2c3', agent_type: 'implementer' };

const edit = (filePath: string) => ({
  cwd: REPO,
  tool_name: 'Edit',
  tool_input: { file_path: filePath, old_string: 'one', new_string: 'two' },
});
const write = (filePath: string, content = 'text') => ({
  cwd: REPO,
  tool_name: 'Write',
  tool_input: { file_path: filePath, content },
});
const patch = (lines: readonly string[], cwd?: string) => ({
  cwd,
  tool_name: 'Edit',
  tool_input: ['*** Begin Patch', ...lines, '*** End Patch', ''].join('\n'),
});

const deletion = (path: string) => ({ ...patch([`*** Delete File: ${path}`]), ...SUBAGENT });

function collectInto(texts: string[]) {
  return {
    write(text: string): void {
      texts.push(text);
    },
  };
}

async function* stdinOf(payload: object): AsyncGenerator<Buffer> {
  yield Buffer.from(JSON.stringify(payload));
}

/** What the guard answers to a call: its exit code, its reason for a refusal, and its stderr. */
async function answerTo(payload: object, policyText?: string) {
  const out: string[] = [];
  const errors: string[] = [];
  const { exitCode } = await dispatchPreToolUse(claudePolicyRoutes, renderClaudeDecision, {
    stdin: stdinOf(payload),
    stdout: collectInto(out),
    stderr: collectInto(errors),
    readPriorContent: () => '',
    isInOtherRepository: () => false,
    primaryCheckout: { holds: () => false, defaultBranch: () => 'main' },
    protectedNameOf: protectedNameIn(REPO, probe),
    loadSnapshot: (url) =>
      loadPolicySnapshot(url, policyText === undefined ? undefined : async () => policyText),
  });
  const reasons = out.map(
    (line) =>
      PreToolUseDenyResponseSchema.parse(JSON.parse(line)).hookSpecificOutput
        .permissionDecisionReason,
  );
  return { exitCode, reasons, errors: errors.join('') };
}

const PASSED = { exitCode: 0, reasons: [] };

const PROTECTED = [
  'AGENTS.md',
  'CLAUDE.md',
  '.agent/practice-core/decision-records/x.md',
  '.agent/directives/x.md',
  '.agent/rules/x.md',
  '.agent/sub-agents/roles.md',
  '.claude/rules/x.md',
];

/** Each refused call, with the name its refusal gives. */
const REFUSED: readonly (readonly [string, object, string])[] = [
  ...CHECKOUTS.flatMap((top) =>
    PROTECTED.map((name) => [`Edit ${top}/${name}`, edit(`${top}/${name}`), name] as const),
  ),
  ['Write of a new rule', write(`${REPO}/.agent/rules/new.md`), '.agent/rules/new.md'],
  [
    'a patch that adds',
    patch(['*** Add File: .agent/rules/new.md', '+text'], REPO),
    '.agent/rules/new.md',
  ],
  [
    'a patch that updates, after a file that is free',
    patch(['*** Add File: docs/a.md', '+a', '*** Update File: CLAUDE.md', '@@', '+b'], BESIDE),
    'CLAUDE.md',
  ],
  [
    'a patch that deletes',
    patch(['*** Delete File: .agent/directives/x.md'], REPO),
    '.agent/directives/x.md',
  ],
  [
    'a patch that moves in',
    patch(['*** Update File: docs/x.md', '*** Move to: .agent/rules/x.md'], REPO),
    '.agent/rules/x.md',
  ],
  [
    'a patch that moves out',
    patch(['*** Update File: .agent/rules/x.md', '*** Move to: docs/x.md'], REPO),
    '.agent/rules/x.md',
  ],
  ['a path that climbs in', edit(`${REPO}/.agent/skills/../rules/x.md`), '.agent/rules/x.md'],
  ['other letter case', edit(`${REPO}/.Agent/RULES/x.md`), '.Agent/RULES/x.md'],
  ['a link that leads in', edit(`${LINK_IN}/x.md`), '.agent/rules/x.md'],
  ['a link at a protected name', edit(LINK_OUT), '.agent/rules/linked.md'],
  ['a path that cannot be placed with certainty', edit(UNPLACED), 'unplaced.md'],
  ['a checkout that cannot be read', edit(`${UNREADABLE}/.agent/rules/x.md`), '.agent/rules/x.md'],
  [
    'a path that cannot be placed with certainty',
    edit('~/clone/.agent/rules/x.md'),
    '.agent/rules/x.md',
  ],
  [
    'a path that cannot be placed with certainty',
    edit(` ${REPO}/.agent/rules/x.md `),
    '.agent/rules/x.md',
  ],
];

describe('canonical policy: the files that no subagent changes', () => {
  it.each(REFUSED)('refuses a subagent: %s', async (_case, payload, name) => {
    const { exitCode, reasons } = await answerTo({ ...payload, ...SUBAGENT });

    expect(exitCode).toBe(0);
    expect(reasons).toHaveLength(1);
    expect(reasons[0]).toContain(`a subagent does not change \`${name}\`. `);
  });

  it.each(REFUSED)('lets a main session through: %s', async (_case, payload) => {
    expect(await answerTo(payload)).toMatchObject(PASSED);
    expect(await answerTo({ ...payload, agent_type: 'coordinator' })).toMatchObject(PASSED);
  });

  it('refuses a subagent a relative path with no folder to place it, by its name', async () => {
    const { reasons } = await answerTo(deletion('docs/../.agent/rules/x.md'));
    expect(reasons[0]).toContain('`.agent/rules/x.md`');
    expect(await answerTo(deletion('docs/x.md'))).toMatchObject(PASSED);
  });

  it.each([
    ...[
      '.agent/skills/x/SKILL-CANONICAL.md',
      '.agent/sub-agents/templates/x.md',
      '.agent/hooks/policy.json',
      '.agent/memory/active/x.md',
      '.agent/plans/x.md',
      '.agent/rules-draft.md',
      '.agent/sub-agents/roles.md.bak',
      'agent-tools/AGENTS.md',
      'docs/CLAUDE.md',
      'docs/.agent/rules/x.md',
    ].flatMap((name) => CHECKOUTS.map((top) => edit(`${top}/${name}`))),
    ...PROTECTED.map((name) => edit(`${OTHER}/${name}`)),
    write(`${SCRATCH}/.agent/rules/draft.md`),
    write(`${UNREADABLE}/docs/x.md`),
    write(`${REPO}/docs/x.md`, 'see .agent/rules/x.md'),
  ])('lets a subagent change a neighbour or another repository: %j', async (payload) => {
    expect(await answerTo({ ...payload, ...SUBAGENT })).toMatchObject(PASSED);
  });

  it.each([
    'pnpm portability:fix',
    'cat .agent/rules/x.md',
    'grep -rn word .agent/rules',
    'git show HEAD:.agent/rules/x.md',
    'git diff -- .agent/rules',
    'git log -- .agent/rules',
    'git add .agent/rules/x.md',
    "git commit -m 'docs(rules): say it' -- .agent/rules/x.md .claude/rules/x.md",
    'git merge origin/main',
  ])('lets a subagent run %s', async (command) => {
    const payload = { cwd: BESIDE, tool_name: 'Bash', tool_input: { command }, ...SUBAGENT };

    expect(await answerTo(payload)).toMatchObject(PASSED);
  });

  it.each(['', null, 7])('takes a call with the agent_id %j for a subagent', async (agentId) => {
    const { reasons } = await answerTo({ ...edit(`${REPO}/AGENTS.md`), agent_id: agentId });

    expect(reasons[0]).toContain('`AGENTS.md`');
  });

  it('tells the subagent how to report what it would have changed', async () => {
    const { reasons } = await answerTo({ ...edit(`${REPO}/AGENTS.md`), ...SUBAGENT });

    expect(reasons[0]).toContain('PRACTICE-CORE-FINDING:');
  });

  it.each([
    'none',
    { paths: 'AGENTS.md', message: 'm', citation: 'c' },
    ...[
      '',
      '/',
      '/AGENTS.md',
      './AGENTS.md',
      '.agent/../AGENTS.md',
      '.agent//rules/',
      '.agent/rules/*',
      '.agent\\rules',
      ' AGENTS.md',
      'AGENTS.md ',
    ].map((path) => ({ paths: ['CLAUDE.md', path], message: 'm', citation: 'c' })),
  ])(
    'with the list malformed as %j, stops the edits of a subagent alone, and no command',
    async (section) => {
      const text = JSON.stringify({
        hooks: {
          preToolUse: { blocked_patterns: [] },
          preToolUseContent: { blocked_patterns: [], protected_files: section },
        },
      });
      const free = edit(`${REPO}/docs/x.md`);
      const build = { tool_name: 'Bash', tool_input: { command: 'pnpm agent-tools:build' } };

      const stopped = await answerTo({ ...free, ...SUBAGENT }, text);
      expect(stopped).toMatchObject({ exitCode: 2, reasons: [] });
      expect(stopped.errors).toContain('.agent/hooks/policy.json');
      expect(await answerTo(free, text)).toMatchObject(PASSED);
      expect(await answerTo({ ...build, ...SUBAGENT }, text)).toMatchObject(PASSED);
      expect(await answerTo(build, text)).toMatchObject(PASSED);
    },
  );

  it('refuses nothing under a policy with no list', async () => {
    const text = JSON.stringify({ hooks: { preToolUseContent: { blocked_patterns: [] } } });

    expect(await answerTo({ ...edit(`${REPO}/AGENTS.md`), ...SUBAGENT }, text)).toMatchObject(
      PASSED,
    );
  });
});
