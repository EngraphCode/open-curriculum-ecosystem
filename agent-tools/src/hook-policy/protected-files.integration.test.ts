import { describe, expect, it } from 'vitest';

import {
  ADVICE,
  answerTo,
  BESIDE,
  CHECKOUTS,
  LINK_IN,
  LINK_OUT,
  OTHER,
  PASSED,
  PROTECTED,
  REPO,
  SCRATCH,
  SUBAGENT,
  UNPLACED,
  UNREADABLE,
  type HookPayload,
} from './test-helpers/protected-files-layout.js';

/** The guard against edits of the files that no subagent changes. No tool is run. */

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

/** Each refused call, with the name its refusal gives. */
const REFUSED: readonly (readonly [string, HookPayload, string])[] = [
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
  [
    'Write of a new page in a protected folder that lies among free ones',
    write(`${REPO}/.agent/skills/domain-craft/testing/new.md`),
    '.agent/skills/domain-craft/testing/new.md',
  ],
  ['a path that climbs in', edit(`${REPO}/.agent/skills/../rules/x.md`), '.agent/rules/x.md'],
  ['other letter case', edit(`${REPO}/.Agent/RULES/x.md`), '.Agent/RULES/x.md'],
  ['a link that leads in', edit(`${LINK_IN}/x.md`), '.agent/rules/x.md'],
  ['a link at a protected name', edit(LINK_OUT), '.agent/rules/linked.md'],
  ['a path with a space at either end', edit(` ${REPO}/.agent/rules/x.md `), '.agent/rules/x.md'],
];

/** Each call refused because the place of its file cannot be told, with the name its refusal gives. */
const UNPLACED_CALLS: readonly (readonly [string, HookPayload, string])[] = [
  ['a link that leads nowhere', edit(UNPLACED), 'unplaced.md'],
  ['a checkout that cannot be read', edit(`${UNREADABLE}/.agent/rules/x.md`), '.agent/rules/x.md'],
  ['the home folder', edit('~/clone/.agent/rules/x.md'), '.agent/rules/x.md'],
  [
    'no folder to read it from',
    patch(['*** Delete File: docs/../.agent/rules/x.md']),
    '.agent/rules/x.md',
  ],
];

describe('the guard on edits: the files that no subagent changes', () => {
  it.each(REFUSED)('refuses a subagent: %s', async (_case, payload, name) => {
    const { exitCode, reasons } = await answerTo({ ...payload, ...SUBAGENT });

    expect(exitCode).toBe(0);
    expect(reasons).toHaveLength(1);
    expect(reasons[0]).toContain(`a subagent does not change \`${name}\`. `);
  });

  it.each(UNPLACED_CALLS)(
    'refuses a subagent, and says that the place cannot be told: %s',
    async (_case, payload, name) => {
      const { reasons } = await answerTo({ ...payload, ...SUBAGENT });

      expect(reasons).toHaveLength(1);
      expect(reasons[0]).toContain(`where \`${name}\` lies cannot be told`);
      expect(reasons[0]).not.toContain(ADVICE);
    },
  );

  it.each([...REFUSED, ...UNPLACED_CALLS])(
    'lets a main session through: %s',
    async (_case, payload) => {
      expect(await answerTo(payload)).toMatchObject(PASSED);
      expect(await answerTo({ ...payload, agent_type: 'coordinator' })).toMatchObject(PASSED);
    },
  );

  it('lets a subagent change a free file with no folder to place it', async () => {
    const payload = patch(['*** Delete File: docs/x.md']);

    expect(await answerTo({ ...payload, ...SUBAGENT })).toMatchObject(PASSED);
  });

  it.each([
    ...[
      '.agent/skills/x/SKILL-CANONICAL.md',
      '.agent/skills/domain-craft/ui-design/x.md',
      '.agent/skills/domain-craft/testing-notes.md',
      '.claude/skills/oak-testing/SKILL.md',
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

  it('tells the subagent what to do instead, in the words of the policy', async () => {
    const { reasons } = await answerTo({ ...edit(`${REPO}/AGENTS.md`), ...SUBAGENT });

    expect(reasons[0]).toContain(`${ADVICE} Citation: PDR-003.`);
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
  ])('with the list malformed as %j, stops the edits of a subagent alone', async (section) => {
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
    const removal = { cwd: REPO, tool_name: 'Bash', tool_input: { command: 'rm docs/x.md' } };
    expect(await answerTo({ ...removal, ...SUBAGENT }, text)).toMatchObject(PASSED);
  });

  it('refuses nothing under a policy with no list', async () => {
    const text = JSON.stringify({ hooks: { preToolUseContent: { blocked_patterns: [] } } });

    expect(await answerTo({ ...edit(`${REPO}/AGENTS.md`), ...SUBAGENT }, text)).toMatchObject(
      PASSED,
    );
  });
});
