import { describe, expect, it } from 'vitest';

import { isRefusedAsClosed } from './test-helpers/closed-repositories-layout.js';

/**
 * The `gh-closed-write` match kind over command lines as agents spell them, in
 * a clone that closes `up/stream`. Every row is a string given to the matcher;
 * none is run.
 */

const TOKEN = 'GH_TOKEN="$token" ';

describe('gh-closed-write — a write that names the closed repository is refused, token or none', () => {
  it.each([
    'gh pr comment 1 --repo up/stream --body x',
    'gh pr comment 1 --repo=up/stream --body x',
    'gh pr comment 1 -R up/stream --body x',
    'gh pr comment 1 -Rup/stream --body x',
    'gh pr -R up/stream comment 1 --body x',
    'gh pr comment 1 --body x --repo "UP/Stream"',
    'gh pr comment 1 --repo github.com/up/stream --body x',
    'gh pr comment 1 --repo https://github.com/up/stream.git --body x',
    'gh pr comment 1 --repo own/fork --repo up/stream --body x',
    'gh pr review 1 --repo up/stream --approve',
    'gh issue create --repo up/stream --title t --body b',
    'gh label create x --repo up/stream',
    'gh workflow run ci.yml --repo up/stream',
    'gh secret set X --repo up/stream',
    'GH_REPO=up/stream gh pr comment 1 --body x',
    'env GH_REPO=up/stream gh pr comment 1 --body x',
    'export GH_REPO=up/stream; gh pr comment 1 --body x',
    "export GH_REPO=up/stream; bash -c 'gh pr comment 1 --body x'",
    'gh pr comment https://github.com/up/stream/pull/1 --body x',
    'gh pr merge --squash https://github.com/up/stream/pull/1',
    'gh pr close https://github.com/Up/Stream/pull/1 --repo own/fork',
    'gh issue close https://github.com/up/stream/issues/1',
    'gh issue transfer 5 up/stream --repo own/fork',
    'gh issue transfer 5 own/fork --repo up/stream',
    'gh repo delete up/stream --yes',
    'gh repo delete --yes up/stream',
    'gh repo edit https://github.com/up/stream --visibility private',
    'gh api repos/up/stream/issues -f title=x',
    'gh api /repos/Up/Stream/issues/1 -X PATCH -f state=closed',
    'gh api https://api.github.com/repos/up/stream/labels -f name=x',
    'gh api -X POST repos/up/stream/pulls/1/reviews -f event=APPROVE',
    'gh api --input body.json repos/up/stream/issues',
    'GH_REPO=up/stream gh api repos/{owner}/{repo}/issues -f title=x',
    'echo 1 | xargs -I{} gh pr close {} --repo up/stream',
    'cd x && if true; then gh pr close 1 --repo up/stream; fi',
    'X="$(gh pr close 1 --repo up/stream)"',
    "bash <<'EOT'\ngh pr close 1 --repo up/stream\nEOT",
  ])('%s', (command) => {
    expect(isRefusedAsClosed(command)).toBe(true);
    expect(isRefusedAsClosed(`export GH_TOKEN="$token"; ${command}`)).toBe(true);
    expect(isRefusedAsClosed(command.replaceAll(/up\/stream/giu, 'own/fork'))).toBe(false);
  });
});

describe('gh-closed-write — the bot itself is held to it', () => {
  it.each([
    'pnpm agent-tools merge-bot gh --repo up/stream -- pr comment 1 --body-file b.md',
    'pnpm agent-tools merge-bot gh --repo up/stream pr ready 1',
    'pnpm --dir /repo agent-tools merge-bot gh --repo Up/Stream -- pr edit 1 --title x',
    'pnpm --silent agent-tools merge-bot mint-token --scope pull-request-work --repo up/stream',
    'token=$(pnpm --silent agent-tools merge-bot mint-token --repo up/stream --scope x) || exit 1',
    'node agent-tools/dist/src/bin/agent-tools.js merge-bot gh --repo up/stream -- pr ready 1',
  ])('%s', (command) => {
    expect(isRefusedAsClosed(command)).toBe(true);
    expect(isRefusedAsClosed(command.replaceAll(/up\/stream/giu, 'own/fork'))).toBe(false);
  });

  it.each([
    'pnpm agent-tools merge-bot gh --repo up/stream -- pr view 1 --json title',
    'pnpm agent-tools merge-bot gh -- pr ready 1',
    'pnpm agent-tools merge-bot mint-token --scope x',
    'pnpm agent-tools merge-bot mint-token --repo up/stream --help',
    'pnpm agent-tools merge-bot pull-request ready --pr 1',
    'echo merge-bot mint-token --repo up/stream',
  ])('passes %s', (command) => {
    expect(isRefusedAsClosed(command)).toBe(false);
  });
});

describe('gh-closed-write — what passes', () => {
  it.each([
    // Reads of the closed repository.
    'gh pr view 1 --repo up/stream',
    'gh pr list -R up/stream',
    'gh pr checkout 1 --repo up/stream',
    'gh issue view https://github.com/up/stream/issues/1',
    'gh repo view up/stream --json visibility',
    'gh repo clone up/stream',
    'gh api repos/up/stream/pulls/1',
    'gh api -X GET repos/up/stream/issues -f state=open',
    'gh search prs --repo up/stream x',
    'gh pr comment --help',
    'gh api graphql -f query=\'query { repository(owner: "up", name: "stream") { id } }\'',
    // The name in a text.
    `${TOKEN}gh pr comment 1 --repo own/fork --body up/stream`,
    `${TOKEN}gh pr comment 1 --repo own/fork --body https://github.com/up/stream/pull/1`,
    `${TOKEN}gh pr close 1 --repo own/fork --comment https://github.com/up/stream/pull/1`,
    `${TOKEN}gh pr edit 1 --repo own/fork --title "gh pr close 1 --repo up/stream"`,
    `${TOKEN}gh issue create --repo own/fork --title t --body-file up/stream`,
    `${TOKEN}gh api repos/own/fork/issues -f title=x -f body=repos/up/stream/issues`,
    `chmod +x a.sh; ${TOKEN}gh pr comment 1 --repo own/fork --body "as in --repo up/stream"`,
    'git commit -m "docs: gh pr close 1 --repo up/stream is refused"',
    "rg 'gh pr close 1 --repo up/stream' docs",
    // Another repository, whose name only begins or ends alike.
    `${TOKEN}gh pr close 1 --repo up/stream-docs`,
    `${TOKEN}gh pr close 1 --repo ghe.example/up/stream`,
    `${TOKEN}gh api repos/up/streams/issues -f title=x`,
    // The repository that reaches the command is another.
    'GH_REPO=up/stream gh pr close 1 --repo own/fork',
    'export GH_REPO=up/stream; GH_REPO=own/fork gh pr close 1',
    'export GH_REPO=up/stream; unset GH_REPO; gh pr close 1',
    'export GH_REPO=up/stream; env -u GH_REPO gh pr close 1',
    'GH_REPO=up/stream; gh pr close 1',
    // A target that the line does not tell.
    `${TOKEN}gh pr close 1 --repo "$R"`,
    `${TOKEN}gh api "repos/$R/issues" -f title=x`,
    'echo pr close 1 | xargs gh',
  ])('%s', (command) => {
    expect(isRefusedAsClosed(command)).toBe(false);
  });
});

describe('gh-closed-write — a write that names no repository', () => {
  it.each([
    'gh pr comment 1 --body x',
    'gh pr create --title t --body b',
    'gh workflow run ci.yml',
    'gh secret set X',
    'gh api repos/{owner}/{repo}/issues -f title=x',
  ])('%s is refused only in a clone with a remote for the closed one', (command) => {
    expect(isRefusedAsClosed(command, '/fork')).toBe(true);
    expect(isRefusedAsClosed(command, '/fork/docs')).toBe(true);
    expect(isRefusedAsClosed(command, '/repo')).toBe(false);
    expect(isRefusedAsClosed(command, '/lane')).toBe(false);
    expect(isRefusedAsClosed(command, '/elsewhere')).toBe(false);
  });

  it('follows the folder through the line', () => {
    expect(isRefusedAsClosed('cd /fork && gh pr close 1', '/repo')).toBe(true);
    expect(isRefusedAsClosed("cd /fork && bash -c 'gh pr close 1'", '/repo')).toBe(true);
    expect(isRefusedAsClosed('cd /repo && gh pr close 1', '/fork')).toBe(false);
    expect(isRefusedAsClosed('(cd /fork && ls); gh pr close 1', '/repo')).toBe(false);
  });

  it.each([
    'gh pr view 1',
    'gh pr close 1 --repo own/fork',
    'gh pr close https://github.com/own/fork/pull/1',
    'gh repo create new --private',
    'gh secret set X --org own',
    'gh gist create a.md',
    'gh pr close 1 --repo "$R"',
  ])('passes %s there', (command) => {
    expect(isRefusedAsClosed(command, '/fork')).toBe(false);
  });
});
