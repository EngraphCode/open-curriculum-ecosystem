import { describe, expect, it } from 'vitest';

import {
  ADVICE,
  answerTo,
  CHECKOUTS,
  OTHER,
  PASSED,
  PROTECTED,
  REPO,
  SCRATCH,
  SUBAGENT,
} from './test-helpers/protected-files-layout.js';

/**
 * The guard against commands that edit in place the files that no subagent
 * changes, by name or by a search. Every row is a string given to the guard;
 * none is run.
 */

const bash = (command: string, cwd?: string) => ({
  cwd,
  tool_name: 'Bash',
  tool_input: { command },
});

const RULE = '.agent/rules/x.md';
const EDIT = "xargs sed -i '' 's/old/new/g'";

/** Each edit refused by the name it gives, with the name its refusal gives. */
const NAMED: readonly (readonly [string, string])[] = [
  ...PROTECTED.flatMap((name) =>
    [`sed -i 's/a/b/' ${name}`, `perl -pi -e 's/a/b/' ${name}`].map(
      (command) => [command, name] as const,
    ),
  ),
  [`sed -i '' 's/a/b/' docs/x.md ${RULE}`, RULE],
  [`sed -E -i.bak -e 's/a/b/' ${RULE}`, RULE],
  [`gsed --in-place 's/a/b/' ./${RULE}`, RULE],
  [`perl -0777 -i -pe 's/a/b/' ${RULE}`, RULE],
  [`cd .agent && sed -i 's/a/b/' rules/x.md`, RULE],
  [`sed -i 's/a/b/' .agent/rules/*.md`, '.agent/rules/*.md'],
  [`bash -c "sed -i 's/a/b/' ${RULE}"`, RULE],
  ["perl -pi -e 's/a/b/' **/*.md", '**/*.md'],
  [`for f in docs/x.md ${RULE}; do sed -i 's/a/b/' "$f"; done`, RULE],
  [
    `for f in .agent/rules/*.md; do grep -q a "$f" && sed -i 's/a/b/' "$f"; done`,
    '.agent/rules/*.md',
  ],
];

/** Each edit refused because a search that reaches a listed place gives it its files. */
const FED = [
  `git grep -l old | ${EDIT}`,
  `git grep -lz old | xargs -0 perl -pi -e 's/old/new/g'`,
  `git grep -l old -- '*.md' | ${EDIT}`,
  `git grep -l old -- '*.ts' '*.md' | ${EDIT}`,
  `git grep -l old -- docs .agent | ${EDIT}`,
  `git grep -l old -- . ':!.agent/rules' | ${EDIT}`,
  `git grep -l old -- ':!docs' | ${EDIT}`,
  `git -C .agent grep -l old | ${EDIT}`,
  `git grep --files-with-matches old | ${EDIT}`,
  `rg --files-with-matches old | ${EDIT}`,
  `git ls-files | ${EDIT}`,
  `git ls-files '*.json' | xargs grep -l old | ${EDIT}`,
  `grep -rl old . | ${EDIT}`,
  `grep -rl --include='*.md' old .agent | ${EDIT}`,
  `grep -l old .agent/rules/*.md | ${EDIT}`,
  `rg -l old | ${EDIT}`,
  `rg -l -m 1 old .agent | ${EDIT}`,
  `rg -l -t md old | sort -u | ${EDIT}`,
  `rg --files -g '*.{ts,md}' | ${EDIT}`,
  `cd .agent && rg -l old rules | ${EDIT}`,
  `find . -name '*.md' | ${EDIT}`,
  `find .agent -type f -exec sed -i 's/old/new/' {} +`,
  `find . -path ./node_modules -prune -o -name 'README.md' -exec perl -pi -e 's/a/b/' {} \\;`,
  `sed -i 's/old/new/' $(git grep -l old)`,
  'sed -i "s/old/new/" `rg -l old`',
  `for f in $(git grep -l old); do sed -i 's/old/new/' "$f"; done`,
  `git grep -l old | while read -r f; do sed -i 's/old/new/' "$f"; done`,
  `while read -r f; do sed -i 's/old/new/' "$f"; done < <(git grep -l old)`,
  `while read -r f; do sed -i 's/old/new/' "$f"; done <<< "$(git grep -l old)"`,
  `files=$(git grep -l old)\nsed -i 's/old/new/' \${files}`,
  `git grep -l old | xargs -I{} sh -c "sed -i 's/old/new/' {}"`,
  `git grep -n old docs; git grep -l old | sort -u | ${EDIT}`,
  `rg -l --sort path old | ${EDIT}`,
  `rg -l old -g '!*.md' | ${EDIT}`,
  `(cd .agent && git grep -l old) | ${EDIT}`,
  `(git grep -l old; ls docs) | ${EDIT}`,
  `rg -l old | while read -r f; do for a in x; do for b in y; do ls; done; done; sed -i 's/a/b/' "$f"; done`,
  `for d in docs .agent; do rg -l old "$d"; rg -l old .agent; done | ${EDIT}`,
  `sed -i 's/old/new/' $(cd .agent && git grep -l old)`,
  `files=$(git grep -l old)\necho "$files" | while read -r f; do sed -i 's/old/new/' "$f"; done`,
];

/** Each command that a subagent may run at the top of any checkout. */
const FREE = [
  `git grep -l old -- '*.ts' '*.tsx' | ${EDIT}`,
  `git grep -l old -- agent-tools docs | ${EDIT}`,
  `git grep -l old -- 'docs/**/*.md' | ${EDIT}`,
  `git grep -l old -- . ':!.agent' ':^.claude/rules' ':(exclude)AGENTS.md' ':!CLAUDE.md' | ${EDIT}`,
  `git ls-files '*package.json' | ${EDIT}`,
  `git ls-files '*.ts' | xargs rg -l old | ${EDIT}`,
  `git -C agent-tools grep -l old | ${EDIT}`,
  `cd docs && git grep -l old | ${EDIT}`,
  `grep -rl --include='*.ts' old . | ${EDIT}`,
  `grep -rl --exclude-dir=.agent --exclude-dir .claude --exclude='*.md' old . | ${EDIT}`,
  `grep -rl old agent-tools/src docs | ${EDIT}`,
  `rg -l -g '*.{ts,tsx}' old | ${EDIT}`,
  `rg -lt ts old | ${EDIT}`,
  `rg -l old agent-tools | ${EDIT}`,
  `rg -l old -g '!.agent/**' -g '!.claude/**' -g '!AGENTS.md' -g '!CLAUDE.md' | ${EDIT}`,
  `find . -name '*.ts' -not -path '*/node_modules/*' -exec sed -i 's/a/b/' {} +`,
  `find . \\( -name node_modules -o -name .git \\) -prune -o -name '*.ts' -print | ${EDIT}`,
  `find docs -name '*.md' | ${EDIT}`,
  `rg -l old docs | ${EDIT} && git grep -n old`,
  `for f in docs/a.md docs/b.md; do sed -i 's/a/b/' "$f"; done; git grep -n old`,
  `git grep -n old && sed -i 's/old/new/' docs/x.md "docs/$name.md"`,
  `git grep -n old; git grep -l old -- docs | ${EDIT}`,
  `git grep -c old && for f in docs/a.md docs/b.md; do sed -i 's/a/b/' "$f"; done`,
  `rg -n old; f=docs/a.md; sed -i 's/a/b/' "$f"`,
  `grep -rn old . | wc -l; find docs -name '*.md' -exec sed -i 's/a/b/' {} +`,
  `git grep -n old; git grep -l old -- . ':!.agent' ':!.claude' ':!*.md' | ${EDIT}`,
  `n=$(git grep -c old | wc -l); for f in docs/a.md; do sed -i 's/a/b/' "$f"; done; echo "$n"`,
  `for f in docs/a.md; do git grep -n old; sed -i 's/a/b/' "$f"; done`,
  `while read -r f; do sed -i 's/a/b/' "$f"; done < list.txt; git grep -n old`,
  `{ git grep -n old; for f in docs/a.md; do sed -i 's/a/b/' "$f"; done; }`,
  `for f in .agent/rules/*.md; do grep -c old "$f"; done; sed -i 's/a/b/' docs/x.md`,
  `for f in .agent/rules/*.md; do cp "$f" "$out/$f"; sed -i 's/a/b/' "$out/$f"; done`,
  `git ls-files -m '*.ts' | ${EDIT}`,
  `rg -l --sort path --max-columns 200 --type-add 'x:*.y' old docs | ${EDIT}`,
  `git grep -l --threads 4 old docs | ${EDIT}`,
  `grep -rl --color old docs | ${EDIT}`,
  `git grep -l old | xargs sed -n '1p'`,
  `git grep -l old | xargs sed 's/i/j/'`,
  'git grep -l old | xargs git add',
  `sed -n '1,20p' ${RULE}`,
  `sed 's/a/b/' ${RULE}`,
  `perl -ne 'print if /-i/' ${RULE}`,
  `sed -i 's#AGENTS.md#docs/AGENTS.md#' docs/x.md`,
  `sed -i -e '/AGENTS.md/d' docs/x.md docs/AGENTS.md`,
  'cat .agent/rules/x.md > docs/y.md 2>/dev/null',
  `rg "sed -i 's/a/b/' AGENTS.md" docs`,
  `git commit -F - <<'EOF'\ngit grep -l old | ${EDIT}\nsed -i 's/a/b/' AGENTS.md\nEOF`,
  `git add -- ${RULE} && git commit -m 'docs(rules): sed -i AGENTS.md'`,
  'pnpm portability:fix',
];

describe('the guard on commands: in-place edits of the files that no subagent changes', () => {
  it.each(NAMED)('refuses a subagent: %s', async (command, name) => {
    for (const top of CHECKOUTS) {
      const { reasons } = await answerTo({ ...bash(command, top), ...SUBAGENT });

      expect(reasons[0], top).toContain(`a subagent does not change \`${name}\``);
      expect(reasons[0]).toContain(ADVICE);
    }
  });

  it.each(FED)('refuses a subagent the files of a wide search: %s', async (command) => {
    for (const top of CHECKOUTS) {
      const { exitCode, reasons } = await answerTo({ ...bash(command, top), ...SUBAGENT });

      expect(exitCode).toBe(0);
      expect(reasons, top).toHaveLength(1);
      expect(reasons[0]).toContain('edits in place the files that a search finds');
      expect(reasons[0]).toContain(ADVICE);
    }
  });

  it('gives a search that the guard lets through', async () => {
    const { reasons } = await answerTo({ ...bash(FED[0] ?? '', REPO), ...SUBAGENT });
    const cure = /`(?<search>git grep [^`]+)`/u.exec(reasons[0] ?? '')?.groups?.['search'] ?? '';

    expect(cure).toBe(
      "git grep -l 'TEXT' -- . ':!AGENTS.md' ':!CLAUDE.md' ':!.agent/practice-core' " +
        "':!.agent/directives' ':!.agent/rules' ':!.agent/sub-agents/roles.md' ':!.claude/rules'",
    );
    for (const top of CHECKOUTS) {
      const answer = await answerTo({ ...bash(`${cure} | ${EDIT}`, top), ...SUBAGENT });

      expect(answer).toMatchObject(PASSED);
    }
  });

  it.each([...NAMED.map(([command]) => command), ...FED])(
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

  it.each([FED[0] ?? '', `sed -i 's/a/b/' AGENTS.md`])(
    'lets a subagent run %s in another repository and in a scratch folder',
    async (command) => {
      for (const folder of [OTHER, SCRATCH]) {
        expect(await answerTo({ ...bash(command, folder), ...SUBAGENT })).toMatchObject(PASSED);
      }
    },
  );
});
