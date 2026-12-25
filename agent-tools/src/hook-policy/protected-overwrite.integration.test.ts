import { describe, expect, it } from 'vitest';

import {
  ADVICE,
  answerTo,
  CHECKOUTS,
  LINK_IN,
  OTHER,
  PASSED,
  PROTECTED,
  REPO,
  SCRATCH,
  SUBAGENT,
  UNPLACED,
} from './test-helpers/protected-files-layout.js';

/**
 * The guard against commands that write over the files that no subagent
 * changes: a redirect, `tee` and `cp`. Every row is a string given to the guard;
 * none is run.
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
    [`echo a > ${name}`, `ls | tee ${name}`, `cp docs/x.md ${name}`].map(
      (command) => [command, name] as const,
    ),
  ),
  [`echo a >>${RULE}`, RULE],
  [`echo a >| ${RULE}`, RULE],
  [`ls docs &> ${RULE}`, RULE],
  [`ls docs 2>"${RULE}"`, RULE],
  [`cat > ${RULE} <<'EOF'\nhello\nEOF`, RULE],
  [`(cd docs && ls) >> ${RULE}`, RULE],
  [`cd .agent && git show main:AGENTS.md > rules/x.md`, RULE],
  [`bash -c "ls > ${RULE}"`, RULE],
  [`ls | tee -a docs/x.md ${RULE} > /dev/null`, RULE],
  ['cp docs/x.md .agent/rules/', '.agent/rules'],
  ['cp -f docs/AGENTS.md .', 'AGENTS.md'],
  ['cp -r docs/rules .agent/', '.agent/rules'],
  [`cp ${SCRATCH}/x.md ${LINK_IN}`, '.agent/rules'],
];

/** Each command refused because the place of its file cannot be told. */
const UNPLACED_COMMANDS = [
  `ls > "$lane/${RULE}"`,
  `ls | tee "$lane/${RULE}"`,
  `cp docs/x.md ~/clone/${RULE}`,
];

/** Each command that a subagent may run at the top of any checkout. */
const FREE = [
  'cat .agent/rules/x.md > docs/y.md',
  'cp .agent/rules/x.md docs/',
  'cp -R .agent/rules "$scratch/rules"',
  'tee docs/y.md < AGENTS.md',
  'cat AGENTS.md 2>/dev/null',
  'cd .agent/rules && cat x.md 2>&1 | tail -3',
  'cat docs/<1-3> <-> AGENTS.md',
  'cp -t docs AGENTS.md',
  'ls -d docs/* | xargs -n 1 cp AGENTS.md',
  'cat AGENTS.md > "$scratch/out"',
  'git show origin/main:AGENTS.md > "$scratch/a.md"',
  'diff AGENTS.md CLAUDE.md > /dev/stderr',
  `ls > ${UNPLACED}`,
  "cat > docs/y.md <<'EOF'\nAGENTS.md > CLAUDE.md\necho a > .agent/rules/x.md\ntee AGENTS.md\nEOF",
  "git commit -m 'docs(rules): a > AGENTS.md' -- AGENTS.md",
  'echo a \\> AGENTS.md ">" CLAUDE.md',
  'cp docs/x.md .agent/',
  'pnpm portability:fix > docs/log.txt 2>&1',
];

describe('the guard on commands: those that write over the files that no subagent changes', () => {
  it.each(REFUSED)('refuses a subagent: %s', async (command, name) => {
    for (const top of CHECKOUTS) {
      const { exitCode, reasons } = await answerTo({ ...bash(command, top), ...SUBAGENT });

      expect(exitCode).toBe(0);
      expect(reasons, top).toHaveLength(1);
      expect(reasons[0]).toContain(`a subagent does not change \`${name}\``);
      expect(reasons[0]).toContain(ADVICE);
    }
  });

  it.each(UNPLACED_COMMANDS)(
    'refuses a subagent, and says that the place cannot be told: %s',
    async (command) => {
      const { reasons } = await answerTo({ ...bash(command, SCRATCH), ...SUBAGENT });

      expect(reasons[0]).toContain(`where \`${RULE}\` lies cannot be told`);
    },
  );

  it.each([...REFUSED.map(([command]) => command), ...UNPLACED_COMMANDS])(
    'lets a main session run %s',
    async (command) => {
      const payload = { ...bash(command, REPO), agent_type: 'coordinator' };

      expect(await answerTo(payload)).toMatchObject(PASSED);
    },
  );

  it.each(FREE)('lets a subagent run %s', async (command) => {
    for (const top of CHECKOUTS) {
      expect(await answerTo({ ...bash(command, top), ...SUBAGENT }), top).toMatchObject(PASSED);
    }
  });

  it('lets a subagent write a file of the same name in another repository', async () => {
    for (const folder of [OTHER, SCRATCH]) {
      const command = 'ls > AGENTS.md; ls | tee CLAUDE.md; cp docs/x.md .agent/rules/x.md';

      expect(await answerTo({ ...bash(command, folder), ...SUBAGENT })).toMatchObject(PASSED);
    }
  });
});
