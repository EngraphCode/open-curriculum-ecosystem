import { describe, expect, it } from 'vitest';

import { buildPreToolUseDenyResponse, findBlockedPattern } from './blocked-patterns.js';

/**
 * The `gh-owner-write` match kind over command lines as agents spell them.
 * Every row is a string given to the matcher; none is run.
 */

const ENTRY = { pattern: 'gh <write>', match: 'gh-owner-write' } as const;

function isRefused(command: string): boolean {
  return findBlockedPattern(command, [ENTRY]) !== null;
}

const MINT =
  'token=$(pnpm --silent agent-tools merge-bot mint-token --scope pull-request-work) && ' +
  '[ ${#token} -ge 20 ] || exit 1; ';

describe('gh-owner-write — a pr or issue write with no token is refused', () => {
  it.each([
    'gh pr comment 191 --body-file premises.md',
    'gh pr create --base engraph --head docs/x --title t --body-file b.md',
    'gh pr edit 190 --title "a new title"',
    'gh pr merge 5 --merge',
    'gh pr close 5',
    'gh pr ready 5',
    'gh issue comment 12 --body "seen"',
    'gh issue create --title t --body b',
    'cd /repo && gh pr comment 1 --body x',
    'true; gh pr edit 1 --add-label x',
    'echo start\ngh pr comment 1 --body x',
    'GH_TOKEN="" gh pr comment 1 --body x',
    "GH_TOKEN='' gh pr comment 1 --body x",
    'GH_PAGER=cat gh pr comment 1 --body x',
    'gh pr -R o/r comment 1 --body x',
    'gh pr comment 1 --body --help',
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(true);
  });
});

describe("gh-owner-write — a review with no token is refused, since a person's review is theirs to give", () => {
  it.each([
    'gh pr review 5 --approve',
    'gh pr review 5 -a',
    'gh pr review 5 --request-changes --body "see the thread"',
    'gh pr review 5 --comment --body "looks right"',
    'gh pr review 5',
    'gh pr review',
    'gh pr -R o/r review 5 --approve',
    "bash -c 'gh pr review 5 --approve'",
    "bash <<'EOT'\ngh pr review 5 --approve\nEOT",
    'echo 5 | xargs gh pr review --approve',
    'echo 5 | xargs -I{} gh pr review {} --approve',
    'env -u GH_TOKEN gh pr review 5 --approve',
    'GH_TOKEN="$token" env -u GH_TOKEN gh pr review 5 --approve',
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(true);
  });

  it.each([
    `${MINT}GH_TOKEN="$token" gh pr review 5 --comment --body x`,
    'export GH_TOKEN="$token"; gh pr review 5 --comment --body x',
    'gh pr review --help',
    'gh pr view 5 --json reviews,reviewDecision',
  ])('%s, which carries a token or only reads, passes', (command) => {
    expect(isRefused(command)).toBe(false);
  });
});

describe('gh-owner-write — a subcommand the table does not list is refused', () => {
  it.each([
    'gh workflow run ci.yml',
    'gh run rerun 1',
    'gh event listen --resource x',
    'gh stack push',
    'gh made-up thing',
    'gh repo delete o/r',
    'gh variable set X --body y',
    'gh pr --unknown view 1',
    'gh repo edit -h https://example.org',
    'gh repo create -h https://example.org',
    'gh config set -h github.com editor vim',
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(true);
  });
});

describe('gh-owner-write — a token that never reaches gh is no token', () => {
  it.each([
    'GH_TOKEN=abc; gh pr comment 1 --body x',
    'GH_TOKEN="$t" && gh pr edit 1 --title x',
    'GH_TOKEN="$(pnpm --silent agent-tools merge-bot mint-token --scope pull-request-work)" || exit 1\ngh pr edit 1 --title x',
    'GH_TOKEN="$TOK" gh pr comment 1 --body a; gh pr edit 2 --title b',
    'export GH_TOKEN=; gh pr comment 1',
    'export GH_TOKEN="$t"; unset GH_TOKEN; gh pr comment 1',
    'export GH_TOKEN="$t"; export -n GH_TOKEN; gh pr comment 1',
    'export GH_TOKEN="$t"; GH_TOKEN=; gh pr comment 1',
    'export GH_TOKEN="$t"; env -u GH_TOKEN gh pr comment 1',
    'GH_TOKEN="$t" env -uGH_TOKEN gh pr comment 1',
    'GH_TOKEN="$t" env --unset=GH_TOKEN gh pr comment 1',
    'GH_TOKEN="$t" env -i gh pr comment 1',
    'GH_TOKEN="$t" echo "$(gh pr comment 1)"',
    'echo "$(export GH_TOKEN=x)"; gh pr comment 1',
    "bash -c 'export GH_TOKEN=x'; gh pr comment 1",
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(true);
  });
});

describe('gh-owner-write — a token minted in place is no token, since a failed mint leaves it empty', () => {
  it.each([
    'GH_TOKEN="$(mint)" gh pr comment 1',
    'GH_TOKEN=$(mint) gh pr comment 1',
    'GH_TOKEN=`mint` gh pr comment 1',
    'export GH_TOKEN="$(mint)"; gh pr comment 1',
    'export GH_TOKEN=`mint`; gh pr comment 1',
    'env GH_TOKEN="$(mint)" gh pr comment 1',
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(true);
  });
});

describe('gh-owner-write — a write is found wherever the command word stands', () => {
  it.each([
    'for n in 1 2; do gh pr edit $n --title x; done',
    'if ! gh pr ready 5; then echo x; fi',
    '{ gh pr close 1; }',
    '(gh pr close 1)',
    'X="$(gh pr close 1)"',
    'env gh pr comment 1 --body x',
    'env -C /tmp A=1 gh pr comment 1',
    'command gh pr comment 1',
    'exec gh pr comment 1',
    'nohup gh pr comment 1 &',
    'time -p gh pr comment 1',
    'timeout 60 gh pr comment 1',
    'lockf -k a.lock gh pr comment 1',
    'lockf -ks -t 5 a.lock gh pr comment 1',
    'lockf a.lock export GH_TOKEN="$token"; gh pr comment 1',
    'lockf a.lock env export GH_TOKEN=abc; gh pr comment 1',
    'token=$(mint); lockf a.lock env token=abc ls; GH_TOKEN="$token" gh pr comment 1',
    'token=$(mint); lockf a.lock nice token=abc ls; GH_TOKEN="$token" gh pr comment 1',
    'lockf a.lock env X=/usr/bin/cd gh pr comment 1',
    'timeout -k 5 --signal KILL 60 gh pr comment 1',
    'sudo -u me gh pr comment 1',
    'echo 1 | xargs -I{} gh pr close {}',
    'echo 1 | xargs -n 1 gh pr close',
    'echo pr close 1 | xargs gh',
    'echo repos/o/r/labels/x -X DELETE | xargs gh api',
    'noglob gh pr comment 1',
    "find . -name '*.md' -exec gh pr comment 1 --body-file {} \\;",
    '/opt/homebrew/bin/gh pr comment 1',
    '2>/dev/null gh pr comment 1',
    "bash -c 'gh pr comment 1'",
    "bash <<'EOT'\ngh pr comment 1\nEOT",
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(true);
  });
});

describe('gh-owner-write — a write that carries a token passes', () => {
  it.each([
    'lockf a.lock env GH_TOKEN=abc gh pr comment 1',
    'export GH_TOKEN=abc; lockf a.lock env unset GH_TOKEN; gh pr comment 1',
    `${MINT}GH_TOKEN="$token" gh pr comment 191 --body-file premises.md`,
    'GH_TOKEN="$token" gh pr create --title t --body b',
    'GH_TOKEN=$token gh pr edit 1 --title t',
    'export GH_TOKEN="$token"; gh pr comment 1 --body x',
    'export GH_TOKEN="$token" && gh pr comment 1 && gh pr ready 1',
    'GH_TOKEN="$token" env gh pr comment 1',
    'env GH_TOKEN="$token" gh pr comment 1',
    'GH_TOKEN="$token" timeout 60 gh pr comment 1',
    'GH_TOKEN="$token" bash -c \'gh pr comment 1\'',
    'export GH_TOKEN="$token"; X="$(gh pr create --fill)"',
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(false);
  });
});

describe('gh-owner-write — a token survives the reading of the line as text a shell may run', () => {
  it.each([
    `${MINT}GH_TOKEN="$token" gh pr edit 1 --title t; bash check.sh`,
    'GH_TOKEN="${token}" gh pr edit 1 --title t; bash check.sh',
    'export GH_TOKEN="$token"; gh pr edit 1 --title t; bash check.sh',
    'bash <<\'EOT\'\nexport GH_TOKEN="$token"\ngh pr edit 1\nEOT',
    'op=$(env -u GH_TOKEN -u GITHUB_TOKEN gh auth token --user "<login>") || exit 1; bash x.sh',
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(false);
  });

  it.each([
    'GH_TOKEN="" gh pr edit 1 --title t; bash check.sh',
    'bash <<\'EOT\'\nGH_TOKEN="" gh pr edit 1\nEOT',
    'bash <<\'EOT\'\nexport GH_TOKEN="$(mint)"\ngh pr edit 1\nEOT',
  ])('%s, with none, is refused', (command) => {
    expect(isRefused(command)).toBe(true);
  });
});

describe('gh-owner-write — a read passes', () => {
  it.each([
    'gh pr view 194 --json state,mergeStateStatus',
    'gh pr list --state open',
    'gh pr ls',
    'gh pr -R o/r view 1',
    'gh pr --repo=o/r view 1',
    'gh pr checks 194',
    'gh pr diff 194',
    'gh pr checkout 194',
    'gh issue view 12',
    'gh run watch 1',
    'gh agent-task list',
    'gh agent-task view 1',
    'gh variable get X --repo o/r',
    'gh search prs --author me',
    'gh auth status',
    'env -u GH_TOKEN gh pr view 1',
    'echo 1 | xargs gh pr view',
    'gh',
    'gh --version',
    'gh --help',
    'gh help pr',
    'gh pr comment --help',
    'gh repo deploy-key add --help',
    'gh -h',
    'gh pr comment -h',
    'gh repo delete -h',
    'gh api -h',
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(false);
  });
});

describe('gh-owner-write — gh that is not the command word is no invocation', () => {
  it.each([
    'which gh',
    'command -v gh',
    'command -v gh jq',
    'command -V gh jq',
    'brew upgrade gh',
    'ls /opt/homebrew/Cellar/gh',
    'rg gh docs',
    'echo gh pr comment 1',
    'timeout 60 rg gh docs',
    'sudo -u gh ls',
    'git commit -m "docs: the guard refuses gh pr comment without a token"',
    "cat > note.md <<'EOT'\ngh pr comment 1\nEOT",
  ])('%s', (command) => {
    expect(isRefused(command)).toBe(false);
  });
});

describe('gh-owner-write — each reading of a hash after a parenthesis is judged alone', () => {
  it('refuses a write in a reading that exports no token', () => {
    expect(isRefused("(#a) don't\nexport GH_TOKEN=x #'; gh pr comment 1")).toBe(true);
  });

  it('passes a write in a line that exports a token in every reading', () => {
    expect(isRefused('export GH_TOKEN=x; ls (#i)a*; gh pr comment 1')).toBe(false);
  });
});

describe('gh-owner-write — the refusal', () => {
  it('gives the route to take instead, and does not warn the agent off it', () => {
    const { permissionDecisionReason } = buildPreToolUseDenyResponse({
      ...ENTRY,
      concept: 'owner-credential-write',
      reappraisal: 'Use the typed command.',
      citation: '.agent/rules/x.md',
    }).hookSpecificOutput;

    expect(permissionDecisionReason).toContain('owner-credential-write');
    expect(permissionDecisionReason).toContain('Use the typed command.');
    expect(permissionDecisionReason).toContain('.agent/rules/x.md');
    expect(permissionDecisionReason).not.toContain('sibling');
  });
});
