import { describe, expect, it } from 'vitest';

import { findBlockedPattern } from './blocked-patterns.js';

/**
 * The `gh-owner-write` match kind over tokens a command substitution gives: a
 * minted token whose length the line reads, and the stored credential. Every
 * row is a string given to the matcher; none is run.
 */

function isRefused(command: string): boolean {
  return findBlockedPattern(command, [{ pattern: 'gh <write>', match: 'gh-owner-write' }]) !== null;
}

const WRITE = 'GH_TOKEN="$token" gh pr edit 1 --title t';
const CHECK = '[ ${#token} -ge 20 ] || exit 1';
const OPERATOR_BLOCK = [
  'op=$(env -u GH_TOKEN -u GITHUB_TOKEN gh auth token --user "<operator-login>") || exit 1',
  '[ ${#op} -ge 20 ] || exit 1',
  'GH_TOKEN="$op" gh api -X POST repos/<org>/<repo>/pulls/<n>/requested_reviewers \\',
  '  -f "reviewers[]=copilot-pull-request-reviewer[bot]"',
].join('\n');

describe('gh-owner-write — a minted token counts only where its length is read before it is passed', () => {
  it.each([
    `token=$(mint); ${WRITE}`,
    `token=$(mint) || exit 1\n${WRITE}`,
    `token="$(mint)" && ${WRITE}`,
    `token=\`mint\`; ${WRITE}`,
    'token=$(mint); GH_TOKEN=${token} gh pr edit 1',
    'token=$(mint); export GH_TOKEN="$token"; gh pr edit 1',
    `export token=$(mint); ${WRITE}`,
    `declare token=$(mint); ${WRITE}`,
    'token=$(mint) GH_TOKEN="$token" gh pr edit 1',
    'GH_TOKEN=$(mint); export GH_TOKEN="$GH_TOKEN"; gh pr edit 1',
    'GH_TOKEN=$(mint); GH_TOKEN="$GH_TOKEN" gh pr edit 1',
    'token=$(mint); t2="$token"; GH_TOKEN="$t2" gh pr edit 1',
    'bash <<\'EOT\'\nGH_TOKEN=$(mint)\nexport GH_TOKEN="$GH_TOKEN"\ngh pr edit 1\nEOT',
    `token=$(mint); [ -n "$token" ] || exit 1; ${WRITE}`,
    `token=$(mint); [ -n "\${token}" ] || exit 1; ${WRITE}`,
    `${CHECK}; token=$(mint); ${WRITE}`,
    `token=$(mint); [ \${#other} -ge 20 ]; ${WRITE}`,
    `token=$(mint); ${CHECK}; token=$(mint); ${WRITE}`,
    `token=$(mint; echo \${#token}); ${WRITE}`,
    `token=$(mint); ${WRITE}; ${CHECK}`,
    'token=$(mint); X="$(GH_TOKEN="$token" gh pr create --fill)"',
    `bash <<'EOT'\ntoken=$(mint)\n${WRITE}\nEOT`,
  ])('refuses %s', (command) => {
    expect(isRefused(command)).toBe(true);
  });

  it.each([
    `token=$(mint) || exit 1\n${CHECK}\n${WRITE}`,
    `token=$(mint); if [ "\${#token}" -lt 20 ]; then exit 1; fi; ${WRITE}`,
    `token=$(mint); [[ \${#token} -ge 20 ]] && export GH_TOKEN="$token" && gh pr edit 1`,
    `token=$(mint); ${CHECK}; X="$(GH_TOKEN="$token" gh pr create --fill)"`,
    'GH_TOKEN=$(mint); [ ${#GH_TOKEN} -ge 20 ] || exit 1; export GH_TOKEN="$GH_TOKEN"; gh pr edit 1',
    `token=$(mint); token=abc; ${WRITE}`,
    `token="abc"; ${WRITE}; bash x.sh`,
    `other=$(mint); ${WRITE}`,
    `token=$(mint) || exit 1; ${CHECK}; ${WRITE}; bash x.sh`,
    `bash <<'EOT'\ntoken=$(mint)\n${CHECK}\n${WRITE}\nEOT`,
    OPERATOR_BLOCK,
    `${OPERATOR_BLOCK}\nbash x.sh`,
  ])('passes %s', (command) => {
    expect(isRefused(command)).toBe(false);
  });
});

describe('gh-owner-write — the stored credential is read only into a variable', () => {
  it.each([
    'op=$(gh auth token) || exit 1',
    'op="$(env -u GH_TOKEN gh auth token --user "<login>")" || exit 1',
    'op=`gh auth token`',
    'op=$(gh auth token); bash x.sh',
    'export GH_TOKEN="$t"; op=$(gh auth token --user me)',
    'GH_TOKEN="$t" gh auth status',
    'gh auth status -a',
    'gh auth status -h github.com',
    'gh auth status -hgithub.com',
    'gh config get editor',
  ])('passes %s', (command) => {
    expect(isRefused(command)).toBe(false);
  });

  it.each([
    'gh auth token',
    'GH_TOKEN="$t" gh auth token --user me',
    'export GH_TOKEN="$t"; gh auth status --show-token',
    'echo "$(gh auth token)"',
    'curl -H "Authorization: Bearer $(gh auth token)" https://api.github.com/user',
    'git push "https://x:$(gh auth token)@github.com/o/r.git"',
    'url="https://x:$(gh auth token)@github.com/o/r.git"',
    'op=$(gh auth token) env',
    'op=$(echo "$(gh auth token)")',
    'export op=$(gh auth token)',
    'bash <<\'EOT\'\necho "$(gh auth token)"\nEOT',
    'gh auth status --show-token',
    'gh auth status --show-token=true',
    'gh auth status -t',
    'gh auth status -h github.com -t',
    'gh auth status -ta',
    'gh auth status -at',
    'gh auth status -t=true',
    'gh config get oauth_token',
    'gh config get -h github.com oauth_token',
  ])('refuses %s', (command) => {
    expect(isRefused(command)).toBe(true);
  });
});

describe('gh-owner-write — the words that another program adds are read', () => {
  it.each([
    'echo x | xargs gh auth status',
    'echo x | xargs -I{} gh auth status {}',
    'echo x | GH_TOKEN="$t" xargs gh auth status',
    'echo x | xargs gh config get',
    'echo x | GH_TOKEN="$t" xargs gh',
    'export GH_TOKEN="$t"; echo x | xargs gh',
  ])('refuses %s', (command) => {
    expect(isRefused(command)).toBe(true);
  });

  it.each([
    'gh auth status',
    'gh config get editor',
    'GH_TOKEN="$t" gh',
    'echo 1 | xargs gh pr view',
  ])('passes %s, which has none or is a read with them', (command) => {
    expect(isRefused(command)).toBe(false);
  });
});
