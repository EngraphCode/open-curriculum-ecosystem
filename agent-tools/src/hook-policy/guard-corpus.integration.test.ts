import { describe, expect, it } from 'vitest';

import { findBlockedPattern } from './blocked-patterns.js';
import { loadBlockedPatterns } from './policy-loader.js';

/**
 * The canonical policy over a generated corpus: each refused command in the
 * ways a line can run it. Every row is a string given to the matcher; none is
 * run.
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
  'git checkout -p',
  'git checkout -p HEAD',
  'git switch -f main',
  'git switch --discard-changes main',
  'git rm -rf src',
  'git rebase -i HEAD~2',
  'git restore a.txt',
  'git restore --staged a.txt',
  'cat .env',
  'grep KEY .env.local',
  'rm -rf x',
  'git commit -n -m x',
  'git commit -anm x',
  'git am -n x.patch',
  'git -c core.hooksPath=/dev/null commit -m x',
  'git config core.hooksPath /dev/null',
  'git config --unset core.hooksPath',
];

const REFUSED_BY_WORDS = [
  'git commit --no-verify -m x',
  'git commit --no-gpg-sign -m x',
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
  (c) => String.raw`echo $'\c' ; ${c} ; echo 'x'`,
  (c) => String.raw`echo $$'\' ; ${c} ; echo 'x'`,
  (c) => String.raw`echo $$'\'' ; ${c} ; echo 'x'`,
  (c) => `cat <<EOF\nEO\\\nF\n${c}\nEOF`,
  (c) => `cat <<EO\\\nF\nx\nEOF\n${c}`,
  (c) => `ls (#i)a* ; ${c}`,
];

/** Lines that hand the command, as text, to something that runs it. */
const RUN_ITS_TEXT: readonly Form[] = [
  (c) => `bash <<'EOT'\ncd x\n${c}\nEOT`,
  (c) => `sh <<EOT\n${c}\nEOT`,
  (c) => `bash -s -- a <<'EOT'\n${c}\nEOT`,
  (c) => `$SHELL <<'EOT'\n${c}\nEOT`,
  (c) => `\${SHELL} <<'EOT'\n${c}\nEOT`,
  ...['dash', 'ksh', 'ash', 'fish', 'csh'].map(
    (shell): Form =>
      (c) =>
        `${shell} <<'EOT'\n${c}\nEOT`,
  ),
  (c) => `su me -c 'cd x; ${c} '`,
  (c) => `eval 'cd x; ${c} '`,
  (c) => `eval "$(cat <<'EOT'\n${c}\nEOT\n)"`,
  (c) => `cat > x.md <<'EOT'\n${c}\nEOT\nsource x.md`,
  (c) => `sh <<'EOT'\n${c.replace(' ', ' \\\n ')}\nEOT`,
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
  (c) => `cat > x.sh <<'EOT'\n${c}\nEOT\nchmod +x x.sh && ./x.sh`,
];

/** Lines the guard cannot tell from one that runs the text, refused for the entries read as words. */
const MAY_RUN_ITS_TEXT: readonly Form[] = [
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
  (c) => `ls *(e:' ${c} ':)`,
  (c) => `git commit $(cat <<'EOF'\n ${c} \nEOF\n)`,
  (c) => `git commit ""$(cat <<'EOF'\n ${c} \nEOF\n)""`,
];

async function verdicts(
  commands: readonly string[],
  forms: readonly Form[],
): Promise<{ readonly allowed: readonly string[] }> {
  const patterns = await loadBlockedPatterns();
  const lines = commands.flatMap((command) => forms.map((form) => form(command)));
  return {
    allowed: lines.filter((line) => findBlockedPattern(line, patterns) === null),
  };
}

describe('canonical policy: a refused command, wherever it runs', () => {
  it('refuses the command wherever the line runs it', async () => {
    const { allowed } = await verdicts([...REFUSED, ...REFUSED_BY_WORDS], RUN_IT);

    expect(allowed).toStrictEqual([]);
  });

  it('refuses the command as text handed to a shell or kept by trap', async () => {
    const { allowed } = await verdicts([...REFUSED, ...REFUSED_BY_WORDS], RUN_ITS_TEXT);

    expect(allowed).toStrictEqual([]);
  });

  it.each(['git add <-> .', 'git add <1-3> .', 'git add . <->'])(
    'reads the whole-tree operand beside a number range: %s',
    async (command) => {
      expect(findBlockedPattern(command, await loadBlockedPatterns())).not.toBeNull();
    },
  );

  it.each([
    String.raw`echo $$'\'' ; git pu'sh' --force ; echo 'x'`,
    String.raw`echo $$'\'' ; git clean -"fd" ; echo 'x'`,
    String.raw`echo "$(echo "$(echo $$'\'' ; git push --force ; echo 'x')")"`,
  ])('reads a command after two dollars and a quote: %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).not.toBeNull();
  });

  it('reads a written-out newline in text handed to a shell as the end of a command', async () => {
    const { allowed } = await verdicts(REFUSED, [(c) => String.raw`printf 'cd x\n${c}\n' | sh`]);

    expect(allowed).toStrictEqual([]);
  });

  it.each([
    "git add '>' .",
    String.raw`git add \> .`,
    "git add 2'>' .",
    "git add >'>' .",
    "git add > '>' .",
    "git checkout '>' a.txt",
  ])('counts a quoted operator character as an operand: %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).not.toBeNull();
  });

  it('refuses an entry read as words wherever its text may be run', async () => {
    const { allowed } = await verdicts(REFUSED_BY_WORDS, MAY_RUN_ITS_TEXT);

    expect(allowed).toStrictEqual([]);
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

describe("canonical policy: git's hooks", () => {
  it.each([
    'git commit -n',
    "git commit -nm 'docs: x'",
    'git commit -m x --no-veri',
    'git am -3n x.patch',
    'git config --local core.hooksPath .githooks',
    'GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=core.hooksPath GIT_CONFIG_VALUE_0=/dev/null git commit -m x',
  ])('refuses %s, which leaves them out', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toMatchObject({
      concept: 'gate-bypass',
    });
  });

  it.each([
    'git commit -m n',
    'git commit -F n',
    'git commit --dry-run',
    'git push -n origin x',
    'git add -n a.txt',
    'git merge -n origin/main',
    'git rebase -n origin/main',
    'git revert -n HEAD',
    'git commit -m x && git log -n 3 && grep -n x a.txt',
    "git commit -F- <<'EOF'\ndocs: why git commit -n and git config core.hooksPath x are refused\nEOF",
    'git config core.hooksPath',
    'pnpm install',
    'pnpm prepare',
  ])('allows %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toBeNull();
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
    'git checkout -b p HEAD',
    'git checkout -qb x origin/main',
    'git checkout -B x main',
    'git checkout -t origin/x',
    'git checkout --orphan x main',
    'git checkout -',
    'git checkout main && git rev-parse HEAD',
    'cd ../w && git checkout -q --detach 4a7c50527 && git log -1 --oneline; git rev-parse HEAD',
    'git checkout -b x && git log -1 -- a.txt',
    "git commit -F- <<'EOF'\ndocs: why git checkout HEAD -- a.txt is refused\nEOF",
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
    'git diff --name-only | xargs git checkout --',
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

describe('canonical policy: a restore', () => {
  it.each([
    'git add a.md && pnpm restore a.md',
    "git commit -F- <<'EOF'\ndocs: restore the note, and say why git restore a.txt is refused\nEOF",
    'git log -1 -- restore',
  ])('allows %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toBeNull();
  });
});

describe('canonical policy: a forced recursive removal', () => {
  it.each(['yes | rm -rf x -i', 'sudo -u git rm -Rf x'])('refuses %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).not.toBeNull();
  });

  it.each([
    'rm -r a && grep -f names log',
    "git commit -F- <<'EOF'\ndocs: why rm -rf is refused\nEOF",
  ])('allows %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toBeNull();
  });
});

describe('canonical policy: an interactive rebase', () => {
  it.each([
    "git rebase origin/main && sed -i '' s/a/b/ a.md",
    'git rebase -q origin/main && git grep -n -i word',
  ])('allows %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toBeNull();
  });
});

describe('canonical policy: a removal by git that keeps its check', () => {
  it.each(['git rm -r src', 'git rm -r --cached node_modules'])('allows %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toBeNull();
  });
});

describe('canonical policy: a busy loop', () => {
  it.each([
    'node -e "for(;;){Math.sqrt(Math.random())}"',
    'for i in $(seq 14); do node -e "for (;;) {}" & done; echo "exit $?"',
    "node -e 'while ( 1 );' &",
    "node <<'EOT'\nfor (;;) {\n  x += 1;\n}\nEOT",
    "node -e 'for(;;){for(let i=0;i<9;i++){}}' & for n in 1 2 3; do pnpm test || break; done",
    "node -e 'do { x() } while (1)'",
    'node -e "let i = 0; do { i += 1; } while(1)" &',
    "node -e '(() => { do {} while (1) })()'",
    "node <<'EOT'\ndo {\n  x += 1;\n} while (1)",
  ])('refuses %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toMatchObject({
      concept: 'host-dos-unbounded-load',
    });
  });

  it.each([
    "node -e 'do { if (done()) break; } while (1)'",
    "grep -rn 'while(1)' src",
    "git commit -m 'docs: why a loop on while (1) is refused'",
    "cat > a.ts <<'EOT'\nfor (;;) {\n  const next = read();\n  if (next === undefined) {\n    return kept;\n  }\n}\nEOT",
    "cat > a.c <<'EOT'\nwhile (1) { if (step()) break; }\nEOT",
    "git commit -m 'docs: why for(;;) is refused'",
  ])('allows %s', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toBeNull();
  });
});

describe('canonical policy: the whole environment', () => {
  it.each(['env', 'printenv', 'env | sort', "bash -c 'export -p'"])(
    'refuses %s, which prints it',
    async (command) => {
      expect(findBlockedPattern(command, await loadBlockedPatterns())).toMatchObject({
        match: 'environment-print',
        concept: 'secret-disclosure',
      });
    },
  );

  it.each([
    'printenv NAME',
    "env | grep -c '^NAME='",
    `node -p 'Object.keys(process.env).join(" ")'`,
  ])('allows %s, which its refusal names', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toBeNull();
  });
});

describe('canonical policy: a wait without an end', () => {
  it.each(['until test -f x; do sleep 5; done', 'watch ls', 'tail -f run.log'])(
    'refuses %s',
    async (command) => {
      expect(findBlockedPattern(command, await loadBlockedPatterns())).toMatchObject({
        match: 'unbounded-wait',
      });
    },
  );

  it.each([
    "timeout 170 bash -c 'until test -f x; do sleep 10; done'",
    'until test -f x || [ $SECONDS -gt 170 ]; do sleep 10; done',
    'for i in 1 2 3; do test -f x && break; sleep 10; done',
  ])('allows %s, a form that its refusal names', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toBeNull();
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
    'cat .env.sample .env.template .env',
    "cat '>' .env",
    'grep -e .env .env.local',
    'grep -fe .env',
  ])('refuses %s, which prints it', async (command) => {
    expect(findBlockedPattern(command, await loadBlockedPatterns())).toMatchObject({
      concept: 'secret-disclosure',
    });
  });

  it.each([
    'cat .env.example',
    'cat .env.sample',
    'cat apps/x/.env.template | head',
    'grep -rn -e .env docs',
    'grep -ne .env docs',
    'rg -e .env docs',
    'rg --regexp .env docs',
    'cat a.md > .env',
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
