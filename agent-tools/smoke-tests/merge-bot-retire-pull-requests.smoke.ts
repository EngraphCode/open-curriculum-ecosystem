import assert from 'node:assert/strict';

import {
  commitAndPush,
  git,
  outcomeOf,
  refAt,
  retire,
  withRig,
  type RetireRig,
} from './merge-bot-retire-fixture';
import {
  fakeGithub,
  type DoublePullRequest,
  type GithubDoubleOptions,
} from './merge-bot-retire-github-double';

/**
 * `merge-bot retire` against real git, for a branch that never merged and
 * whose tip a closed pull request keeps: `refs/pull/7/head` in the bare
 * repository. It retires with a citation, and deletes nothing when a pull
 * request is opened, reopened or moved between the proof and the delete, for
 * a remote delete and a purely local one.
 *
 * Run by the smoke runner against real git, outside the test suite.
 */

const BRANCH = 'feat/closed';
const KEPT = 'refs/pull/7/head';
const CITED = 'the comment that closed it';
const CLOSED: DoublePullRequest = { number: 7, state: 'CLOSED', head: BRANCH, base: 'main' };
const REOPENED: DoublePullRequest = { ...CLOSED, state: 'OPEN' };
const INTO: DoublePullRequest = { number: 8, state: 'OPEN', head: 'feat/child', base: BRANCH };

const names = (rig: RetireRig): readonly (string | undefined)[] => [
  refAt(rig, rig.origin, `refs/heads/${BRANCH}`),
  refAt(rig, rig.work, `refs/remotes/origin/${BRANCH}`),
  refAt(rig, rig.work, `refs/heads/${BRANCH}`),
];

/** The branch, never merged, everywhere, its tip kept by pull request 7. */
function closedBranch(rig: RetireRig): string {
  git(rig, rig.seed, 'switch', '-q', '-c', BRANCH, 'main');
  const tip = commitAndPush(rig, BRANCH, 'never merged');
  git(rig, rig.origin, 'update-ref', KEPT, tip);
  git(rig, rig.work, 'fetch', '-q', 'origin');
  git(rig, rig.work, 'branch', '-q', '--track', BRANCH, `origin/${BRANCH}`);
  return tip;
}

/** The pull requests before a turn, and after it. */
function turning(
  before: readonly DoublePullRequest[],
  after: readonly DoublePullRequest[],
): { readonly read: () => readonly DoublePullRequest[]; readonly turn: () => void } {
  let now = before;
  return {
    read: () => now,
    turn: () => {
      now = after;
    },
  };
}

await withRig(async (rig) => {
  const tip = closedBranch(rig);
  const github = fakeGithub(rig, { pullRequests: () => [CLOSED] });
  const uncited = await retire(rig, BRANCH, github.fetchImpl);

  assert.equal(uncited.exit, 3, uncited.err);
  assert.match(uncited.out, /--abandoned-by/u);
  assert.equal(github.mints(), 0, 'a token that can write was minted for a refusal');
  assert.deepEqual(names(rig), [tip, tip, tip], 'a refusal deleted a name');

  const cited = await retire(rig, BRANCH, github.fetchImpl, true, CITED);

  assert.equal(cited.exit, 0, cited.err);
  assert.equal(outcomeOf(cited).kind, 'retired');
  assert.ok(cited.out.includes(CITED), 'the report does not give the citation');
  assert.deepEqual(names(rig), [undefined, undefined, undefined], 'a name survived');
  assert.equal(refAt(rig, rig.origin, KEPT), tip, 'the kept head went');
});

/** Run with a change at the mint of the token that deletes, after every proof: refused, nothing deleted. */
async function keepsWhatChangesAtTheMint(
  options: (rig: RetireRig) => GithubDoubleOptions,
): Promise<void> {
  await withRig(async (rig) => {
    const tip = closedBranch(rig);
    const run = await retire(rig, BRANCH, fakeGithub(rig, options(rig)).fetchImpl, true, CITED);

    assert.equal(run.exit, 3, `${run.out}${run.err}`);
    assert.deepEqual(names(rig), [tip, tip, tip], 'a name went after a pull request changed');
  });
}

for (const after of [[REOPENED], [CLOSED, INTO]]) {
  const pulls = turning([CLOSED], after);
  await keepsWhatChangesAtTheMint(() => ({ pullRequests: pulls.read, onMint: pulls.turn }));
}
await keepsWhatChangesAtTheMint((rig) => ({
  pullRequests: () => [CLOSED],
  onMint: () => git(rig, rig.origin, 'update-ref', KEPT, 'refs/heads/main'),
}));

/** A purely local delete, with a pull request opened into the branch after the first reading. */
await withRig(async (rig) => {
  const tip = closedBranch(rig);
  git(rig, rig.origin, 'update-ref', '-d', `refs/heads/${BRANCH}`);
  const pulls = turning([CLOSED], [CLOSED, INTO]);
  const { fetchImpl } = fakeGithub(rig, { pullRequests: pulls.read });
  const run = await retire(rig, BRANCH, async (url, init) => {
    const answer = await fetchImpl(url, init);
    // The kept head is the last thing the proof reads.
    if (url.endsWith('/pull/7/head')) {
      pulls.turn();
    }
    return answer;
  });

  assert.equal(run.exit, 3, `${run.out}${run.err}`);
  assert.deepEqual(names(rig), [undefined, tip, tip], 'a local name went');

  const again = await retire(
    rig,
    BRANCH,
    fakeGithub(rig, { pullRequests: () => [CLOSED] }).fetchImpl,
  );
  assert.equal(again.exit, 0, `${again.out}${again.err}`);
  assert.deepEqual(names(rig), [undefined, undefined, undefined], 'a local name survived');
});

process.stdout.write(
  'merge-bot retire pull requests smoke: OK (kept heads retired, and four late changes that delete nothing)\n',
);
