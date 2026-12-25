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
} from './test-helpers/protected-files-layout.js';

/**
 * The guard against commands that delete or move the files that no
 * subagent changes. Every row is a string given to the guard; none is run.
 */

const bash = (command: string, cwd?: string) => ({
  cwd,
  tool_name: 'Bash',
  tool_input: { command },
});

const RULE = '.agent/rules/x.md';

/** Each refused command, run from the top of any checkout, with the name its refusal gives. */
const REFUSED: readonly (readonly [string, string])[] = [
  ...PROTECTED.flatMap((name) =>
    [
      `rm ${name}`,
      `unlink ${name}`,
      `git rm ${name}`,
      `mv ${name} docs/x.md`,
      `git mv ${name} docs/x.md`,
    ].map((command) => [command, name] as const),
  ),
  ['rm -f docs/x.md -- .agent/rules/x.md', RULE],
  ['/bin/rm "./.agent/rules/x.md" 2>/dev/null', RULE],
  ['rm .Agent/RULES/x.md', '.Agent/RULES/x.md'],
  ['rm .agent/skills/../rules/x.md', RULE],
  ['git rm --cached .agent/rules/x.md', RULE],
  ['git --no-pager rm -q .agent/rules/x.md', RULE],
  ['rm -r .agent/rules', '.agent/rules'],
  ['rm -r .agent/rules/', '.agent/rules'],
  ['rm -r .agent', '.agent/practice-core/'],
  ['git rm -r .claude', '.claude/rules/'],
  ['git rm -r .', 'AGENTS.md'],
  ['mv .agent/sub-agents docs/', '.agent/sub-agents/roles.md'],
  ['rm -r .agent/skills', '.agent/skills/domain-craft/testing/'],
  ['git mv .agent/skills/domain-craft .agent/craft', '.agent/skills/domain-craft/testing/'],
  ['rm *.md', '*.md'],
  ['rm **/*.md', '**/*.md'],
  ['rm .agent/rules/*', '.agent/rules/*'],
  ['rm -r .agent/*', '.agent/*'],
  ['rm .agent/ru*/x.md', '.agent/ru*/x.md'],
  ['mv docs/x.md .agent/rules/x.md', RULE],
  ['mv docs/x.md .agent/rules', '.agent/rules'],
  ['git mv docs/AGENTS.md .', 'AGENTS.md'],
  ['mv docs/rules .agent/', '.agent/rules'],
  ['cd .agent && rm rules/x.md', RULE],
  ['(cd docs && ls) && git rm .agent/rules/x.md', RULE],
  ['(cd /srv/scratch && (cd docs; ls); ls); rm .agent/rules/x.md', RULE],
  ['(cd docs); (cd .agent; (rm rules/x.md))', RULE],
  ['(cd .agent && (cd rules && ls) && rm rules/x.md)', RULE],
  ['cd .agent/rules; git status; git mv x.md y.md', RULE],
  ['git -C .agent rm rules/x.md', RULE],
  ['git -C .agent -C rules mv x.md ../../docs/x.md', RULE],
  ['git fetch && if test -f a; then rm .agent/rules/x.md; fi', RULE],
  ['sudo -n rm .agent/rules/x.md', RULE],
  ['find docs -name x -exec mv {} .agent/rules/ \\;', '.agent/rules'],
  ['bash -c "rm .agent/rules/x.md"', RULE],
  ['cd .agent && sh -c "cd rules && rm x.md"', RULE],
  ['echo "$(git rm .agent/rules/x.md)"', RULE],
  ['rm ".agent/rules/$name.md"', '.agent/rules/$name.md'],
];

/** Each command refused from anywhere, since it names its folder. */
const REFUSED_ANYWHERE: readonly (readonly [string, string])[] = [
  ...CHECKOUTS.flatMap((top) => [
    [`rm ${top}/.agent/rules/x.md`, RULE] as const,
    [`cd ${top} && git rm .agent/rules/x.md`, RULE] as const,
    [`git -C ${top} mv .agent/rules/x.md docs/x.md`, RULE] as const,
    [`mv ${SCRATCH}/x.md ${top}/AGENTS.md`, 'AGENTS.md'] as const,
  ]),
  [`rm ${LINK_IN}/x.md`, RULE],
  [`mv ${SCRATCH}/x.md ${LINK_IN}`, RULE],
  [`rm ${LINK_OUT}`, '.agent/rules/linked.md'],
];

/** Each command refused because the place of its file cannot be told. */
const UNPLACED_COMMANDS = [
  'rm "$lane/.agent/rules/x.md"',
  'rm ~/clone/.agent/rules/x.md',
  'rm "$(git rev-parse --show-toplevel)/.agent/rules/x.md"',
  'rm "/srv/$lane/.agent/rules/x.md"',
  'cd "$lane" && git rm .agent/rules/x.md',
  'git -C "$lane" mv .agent/rules/x.md docs/x.md',
  `rm ${UNREADABLE}/.agent/rules/x.md`,
];

/** Each command that a subagent may run at the top of any checkout. */
const FREE = [
  'pnpm portability:fix',
  'git status',
  'git rm --dry-run .agent/rules/x.md',
  'git mv -n .agent/rules/x.md .agent/rules/y.md',
  'rm .agent/rules-draft.md',
  'rm .agent/sub-agents/roles.md.bak docs/CLAUDE.md docs/.agent/rules/x.md',
  'rm -r .agent/skills/old',
  'rm -r .agent/skills/domain-craft/ui-design',
  'rm *.log',
  'rm -r */dist */node_modules',
  'rm -r */*',
  'git mv .agent/skills/a/SKILL-CANONICAL.md .agent/skills/b/SKILL-CANONICAL.md',
  'git mv .agent/skills/rules .agent/skills/directives',
  'mv notes.md .agent/',
  'mv docs/a.md .',
  'cp .agent/rules/x.md docs/x.md',
  'cat AGENTS.md > docs/x.md; rm docs/y.md',
  'rm docs/x.md && cat .agent/rules/x.md',
  '(cd .agent/rules && ls) && rm notes.md',
  'echo rm AGENTS.md',
  "rg 'rm AGENTS.md' docs",
  'grep -rn rm AGENTS.md .agent/rules',
  "git commit -m 'docs(rules): rm .agent/rules/x.md' -- .agent/rules/x.md",
  'git commit -F - <<EOF\nrm AGENTS.md\ngit rm .agent/rules/x.md\nEOF',
  'chmod +x a.sh && git commit -m "never rm AGENTS.md"',
  'git log -- .agent/rules/x.md | head',
  'git add -- .agent/rules/x.md',
  'git worktree remove .claude/worktrees/lane',
  'rm "$scratch/x.md" ~/x.md',
  'cd "$scratch" && rm -r out && rm notes.md',
  'cd /srv/scratch && rm AGENTS.md && rm -r .agent',
  'cd /srv/other && git rm .agent/rules/x.md CLAUDE.md',
];

describe('the guard on commands: those that delete or move the files that no subagent changes', () => {
  it.each(REFUSED)('refuses a subagent: %s', async (command, name) => {
    for (const top of CHECKOUTS) {
      const { exitCode, reasons } = await answerTo({ ...bash(command, top), ...SUBAGENT });

      expect(exitCode).toBe(0);
      expect(reasons, top).toHaveLength(1);
      expect(reasons[0]).toContain(`a subagent does not change \`${name}\``);
      expect(reasons[0]).toContain(ADVICE);
    }
  });

  it.each(REFUSED_ANYWHERE)('refuses a subagent from any folder: %s', async (command, name) => {
    for (const folder of [REPO, SCRATCH, OTHER, undefined]) {
      const { reasons } = await answerTo({ ...bash(command, folder), ...SUBAGENT });

      expect(reasons[0], folder).toContain(`a subagent does not change \`${name}\``);
    }
  });

  it.each(UNPLACED_COMMANDS)(
    'refuses a subagent, and says that the place cannot be told: %s',
    async (command) => {
      const { reasons } = await answerTo({ ...bash(command, SCRATCH), ...SUBAGENT });

      expect(reasons[0]).toContain(`where \`${RULE}\` lies cannot be told`);
      expect(reasons[0]).not.toContain(ADVICE);
    },
  );

  it('reads a name with no folder to place it by the name alone', async () => {
    const refused = await answerTo({ ...bash('git rm .agent/rules/x.md'), ...SUBAGENT });

    expect(refused.reasons[0]).toContain(`where \`${RULE}\` lies cannot be told`);
    expect(await answerTo({ ...bash('git rm docs/x.md'), ...SUBAGENT })).toMatchObject(PASSED);
  });

  it.each([...REFUSED, ...REFUSED_ANYWHERE].map(([command]) => command).concat(UNPLACED_COMMANDS))(
    'lets a main session run %s',
    async (command) => {
      const payload = bash(command, REPO);

      expect(await answerTo(payload)).toMatchObject(PASSED);
      expect(await answerTo({ ...payload, agent_type: 'coordinator' })).toMatchObject(PASSED);
    },
  );

  it.each(FREE)('lets a subagent run %s', async (command) => {
    for (const top of CHECKOUTS) {
      expect(await answerTo({ ...bash(command, top), ...SUBAGENT }), top).toMatchObject(PASSED);
    }
  });

  it.each([
    'rm AGENTS.md',
    'rm -r .agent',
    'git mv CLAUDE.md docs/CLAUDE.md',
    `rm ${LINK_IN} ${UNPLACED}`,
  ])('lets a subagent run %s in another repository and in a scratch folder', async (command) => {
    for (const folder of [OTHER, SCRATCH]) {
      expect(await answerTo({ ...bash(command, folder), ...SUBAGENT })).toMatchObject(PASSED);
    }
  });

  it.each(['', null, 7])('takes a call with the agent_id %j for a subagent', async (agentId) => {
    const { reasons } = await answerTo({ ...bash('rm AGENTS.md', BESIDE), agent_id: agentId });

    expect(reasons[0]).toContain('`AGENTS.md`');
  });
});
