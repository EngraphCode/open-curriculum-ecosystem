import { describe, expect, it } from 'vitest';

import { findBlockedPattern } from './blocked-patterns.js';
import { loadBlockedPatterns } from './policy-loader.js';

/**
 * The canonical policy over a generated corpus: each refused command in every
 * way a line can run it, and the same command as text in the lines that only
 * search for, print or record text. Every row is a string given to the
 * matcher; none is run.
 */

const REFUSED = [
  'git push --force origin x',
  'git push origin +x',
  'git push origin :x',
  'git push --delete origin x',
  'git push --mirror',
  'git reset --hard',
  'git reset --keep HEAD~1',
  'git clean -fd',
  'git branch -D x',
  'git worktree remove --force ../w',
  'git add -A',
  'git add .',
  'git checkout .',
  'git checkout ./a.txt',
  'git checkout -- a.txt',
  'git checkout HEAD a.txt',
  'git checkout main a.txt',
  'git checkout -f',
  'git switch -f main',
  'git switch --discard-changes main',
  'cat .env',
  'grep KEY .env.local',
];

const REFUSED_BY_WORDS = [
  'git rebase -i HEAD~2',
  'git commit --no-verify -m x',
  'git commit --no-gpg-sign -m x',
  'git restore a.txt',
  'git restore --staged a.txt',
  'git stash drop',
  'git stash clear',
];

type Form = (command: string) => string;

/** Lines that run the command as one of their own. */
const RUN_IT: readonly Form[] = [
  (c) => c,
  (c) => `cd x && ${c} && ls`,
  (c) => `set -e\n${c}\necho ok`,
  (c) => `sudo ${c}`,
  (c) => `A=1 ${c}`,
  (c) => `cat <<'EOT'\nnote\nEOT\n${c}`,
  (c) => `git commit -m "$(cat <<'EOF'\nfix: don't (a\nEOF\n)" && ${c}`,
  (c) => `git commit -m "$(cat <<'EOF'\nfix: a) don't\nEOF\n)"\n${c}`,
  (c) => `git commit -m "$(cat <<'EOF'\nfix\nEOF\n${c}\n)"`,
  (c) => `echo ( ${c} )`,
  (c) => `echo $( ${c} )`,
  (c) => `echo "$( ${c} )"`,
  (c) => `cat <( ${c} )`,
  (c) => `if true; then ${c} ; fi`,
];

/** Lines that hand the command, as text, to something that runs it. */
const RUN_ITS_TEXT: readonly Form[] = [
  (c) => `bash <<'EOT'\ncd x\n${c}\nEOT`,
  (c) => `sh <<EOT\n${c}\nEOT`,
  (c) => `bash -s -- a <<'EOT'\n${c}\nEOT`,
  (c) => `$SHELL <<'EOT'\n${c}\nEOT`,
  (c) => `ssh host <<'EOT'\n${c}\nEOT`,
  (c) => `cat <<'EOT' | bash\n${c}\nEOT`,
  (c) => `sh <<< 'cd x; ${c} ; ls'`,
  (c) => `echo ' ${c} ' | sh`,
  (c) => `echo ' ${c} ' | tee x.md | zsh`,
  (c) => `echo '# note'; echo ' ${c} ' | sh`,
  (c) => `trap 'git status; ${c} ' EXIT`,
  (c) => `echo ' ${c} ' | xargs -I{} sh -c '{}'`,
  (c) => `cat > x.sh <<'EOT'\n${c}\nEOT\nsh x.sh`,
  (c) => `cat > x.md <<'EOT'\n${c}\nEOT\n. ./x.md`,
];

/** Lines the guard cannot tell from one that runs the text, refused for the entries read as words. */
const MAY_RUN_ITS_TEXT: readonly Form[] = [
  (c) => `cat > x.sh <<'EOT'\n${c}\nEOT\nchmod +x x.sh && ./x.sh`,
  (c) => `echo ' ${c} ' > x.sh`,
  (c) => `python3 - <<'EOT'\nos.system(" ${c} ")\nEOT`,
  (c) => `X=' ${c} '; $X`,
  (c) => `printf -v X '%s' ' ${c} '; $X`,
  (c) => `git -c alias.x='! ${c} ' x`,
  (c) => `git config alias.x '! ${c} ' && git x`,
  (c) => `GIT_EDITOR=' ${c} ' git commit`,
  (c) => `git -c core.editor=' ${c} ' commit`,
  (c) => `git grep -O' ${c} ' foo`,
  (c) => `git grep -nO' ${c} ' foo`,
  (c) => `git grep --open-files-in-pager=' ${c} ' foo`,
  (c) => `git log -1 --format=' ${c} ' --output=x`,
  (c) => `git push "ext::sh -c ' ${c} '"`,
  (c) => `rg --pre ' ${c} ' foo`,
  (c) => `gh alias set x '! ${c} '`,
  (c) => `echo ' ${c} ' > .husky/pre-commit; git commit -m x`,
  (c) => `printf '%d' 'a[$( ${c} )]'`,
  (c) => `echo "\${X@P} ${c} "`,
  (c) => `ls (#i)a* ; ${c}`,
  (c) => `ls *(e:' ${c} ':)`,
  (c) => `echo $\r#; ${c} ;`,
  (c) => `echo a > a.md <<'E' =(\n${c}\n:)`,
  (c) => `echo ( a #\` ${c} \``,
  (c) => `echo ' ${c} ' >-`,
  (c) => `cat <<'E' 'a\n${c}\nE'`,
  (c) => `git commit $(cat <<'EOF'\n ${c} \nEOF\n)`,
  (c) => `git commit ""$(cat <<'EOF'\n ${c} \nEOF\n)""`,
];

/** Lines that only search for, print or record the command's words. */
const NAME_IT: readonly Form[] = [
  (c) => `grep -rn '${c}' docs/`,
  (c) => `grep -rn 'never ${c} here' docs/ | head -20`,
  (c) => `rg -n "use ${c} now" .agent`,
  (c) => `git grep -n 'use ${c} now'`,
  (c) => `git log --oneline --grep 'use ${c} now'`,
  (c) => `echo 'never ${c} here'`,
  (c) => `printf '%s\n' 'never ${c} here' >> notes.md`,
  (c) => `cat > /tmp/m.md <<'EOF'\nnever run\n${c}\nhere\nEOF`,
  (c) => `cat > msg.txt <<'EOF'\nnever\n${c}\nEOF\ngit commit -F msg.txt -- a.md`,
  (c) => `git commit -m 'docs: never ${c} here' && git push -u origin HEAD 2>&1`,
  (c) => `git add a.md && git commit -F- <<'EOF'\ndocs: x\n\nnever ${c} here\nEOF`,
  (c) => `git commit -m "$(cat <<'EOF'\ndocs: don't (ever ${c} here\nEOF\n)"`,
  (c) => `gh pr comment 1 --body 'never ${c} here'`,
  (c) => `gh pr create --title x --body "$(cat <<'EOF'\nnever ${c} here\nEOF\n)"`,
];

async function verdicts(
  commands: readonly string[],
  forms: readonly Form[],
): Promise<{ readonly refused: readonly string[]; readonly allowed: readonly string[] }> {
  const patterns = await loadBlockedPatterns();
  const lines = commands.flatMap((command) => forms.map((form) => form(command)));
  return {
    refused: lines.filter((line) => findBlockedPattern(line, patterns) !== null),
    allowed: lines.filter((line) => findBlockedPattern(line, patterns) === null),
  };
}

describe('canonical policy: a refused command, and its words as text', () => {
  it('refuses the command wherever the line runs it', async () => {
    const { allowed } = await verdicts([...REFUSED, ...REFUSED_BY_WORDS], RUN_IT);

    expect(allowed).toStrictEqual([]);
  });

  it('refuses the command as text handed to a shell or kept by trap', async () => {
    const { allowed } = await verdicts([...REFUSED, ...REFUSED_BY_WORDS], RUN_ITS_TEXT);

    expect(allowed).toStrictEqual([]);
  });

  it('refuses an entry read as words wherever its text may be run', async () => {
    const { allowed } = await verdicts(REFUSED_BY_WORDS, MAY_RUN_ITS_TEXT);

    expect(allowed).toStrictEqual([]);
  });

  it('allows a line that only searches for, prints or records the words', async () => {
    const { refused } = await verdicts([...REFUSED, ...REFUSED_BY_WORDS], NAME_IT);

    expect(refused).toStrictEqual([]);
  });

  it('refuses the option on the command itself although its message names it too', async () => {
    const patterns = await loadBlockedPatterns();

    for (const command of [
      "git commit --no-verify -m 'docs: about --no-verify here'",
      "git commit -m 'docs: x' --no-gpg-sign",
      "git add a.md && git commit '--no-verify' --no-verify -F- <<'EOF'\nx\nEOF",
    ]) {
      expect(findBlockedPattern(command, patterns), command).toMatchObject({
        concept: 'gate-bypass',
      });
    }
  });
});

describe('canonical policy: a checkout or a switch that discards edits', () => {
  it.each([
    'git checkout main',
    'git checkout main 2>&1',
    'git checkout main > log.txt',
    'git checkout -q --detach origin/main',
    'git checkout -b x',
    'git checkout -b x origin/main',
    'git checkout -qb x origin/main',
    'git checkout -B x main',
    'git checkout -t origin/x',
    'git checkout --orphan x main',
    'git checkout -',
    'git switch main',
    'git switch -c x',
    'git switch -C x main',
    'git switch --force-create x main',
    'git switch --detach HEAD~1',
  ])('allows %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toBeNull();
  });

  it.each([
    'git checkout ..',
    'git checkout :/',
    'git checkout /repo/a.txt',
    'git checkout --ours -- a.txt',
    'git checkout --pathspec-from-file=list.txt',
    'git checkout --forc main',
    'git checkout -qf main',
    'git switch --discard main',
    'git -C ../lane switch --force main',
  ])('refuses %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toMatchObject({
      concept: 'worktree-destruction',
    });
  });
});

describe('canonical policy: an env file', () => {
  it.each([
    'cat .env',
    'cat ../app/.env.local',
    'cat .env*',
    'sudo cat .env',
    'head -5 .env.production | tail -1',
    'grep KEY .env.local',
    'grep -n -e KEY .env',
    'rg KEY .env.local',
    "sed -n 1,5p '.env'",
    "awk -F= '{print $2}' .env",
    'cut -d= -f2 .env',
    'sort < .env',
    'while read -r line; do echo "$line"; done <.env.local',
    'export $(grep -v "^#" .env | xargs)',
    'sh -c "cat .env"',
    'echo "$(cat .env)"',
    'find . -name ".env*" -exec cat {} +',
    'diff .env .env.example',
    'dd if=.env',
    'cat .env.example .env',
  ])('refuses %s, which prints it', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toMatchObject({
      concept: 'secret-disclosure',
    });
  });

  it.each([
    'cat .env.example',
    'cat apps/x/.env.example | head',
    'grep KEY apps/x/.env.example',
    'grep -n ".env" .gitignore',
    'rg "\\.env" src',
    'rg -g "!.env*" KEY src',
    'grep -c KEY .env.local',
    'grep -lq KEY .env',
    'wc -l .env.local',
    'wc -l < .env.local',
    'ls -la .env.local',
    'ls .env* | head',
    'test -f .env && cat README.md',
    'cp ../.env.local .',
    'cat > .env.local <<EOT\nA=1\nEOT',
    'set -a; . ./.env; set +a',
    'node --env-file=.env.local x.js',
    "sed -i '' s/a/b/ .env",
    'node -e "console.log(process.env.HOME)"',
    'git check-ignore .env',
  ])('allows %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toBeNull();
  });
});
