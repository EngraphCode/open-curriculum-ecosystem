import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { generateKeyPairSync } from 'node:crypto';

import type { GhCommandExecutor } from '../pr-watch/gh.js';
import { HEAD, viewPayload } from '../pr-watch/test-helpers/state-gh-payloads.js';
import { runMergeBotCli, type MergeBotCliInput } from './cli.js';
import { translatedReading } from './merge-reading.js';
import { scriptedGithub, writes, type GithubScript } from './test-helpers/github-fetch-double.js';
import { settledReading } from './test-helpers/pr-state-reading.js';
import { SIGN_OFF_URL, signOffAnswer } from './test-helpers/sign-off-answer.js';

/**
 * What `merge-bot merge` does when its FIRST look at the pull request fails.
 * Each failed look here is a real one: a `gh` answer taken through the
 * translation a real merge uses, so a kind lost on the way fails these cases.
 */

type ReadReading = NonNullable<MergeBotCliInput['readReadingImpl']>;

const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

const REPO = 'https://api.github.com/repos/acme/widgets';
const MERGE_CALL = `PUT ${REPO}/pulls/42/merge`;

/** GitHub minting a token, allowing merge commits and accepting the merge. */
const GITHUB: GithubScript = ({ method, url }) => {
  if (url === SIGN_OFF_URL) {
    return { status: 200, body: signOffAnswer() };
  }
  if (url.endsWith('/installation')) {
    return { status: 200, body: { id: 55 } };
  }
  if (url.endsWith('/access_tokens')) {
    return { status: 201, body: { token: 'a-token', expires_at: '2026-08-06T10:00:00Z' } };
  }
  if (`${method} ${url}` === MERGE_CALL) {
    return { status: 200, body: { merged: true, sha: 'mergesha1' } };
  }
  return url === REPO ? { status: 200, body: { allow_merge_commit: true } } : undefined;
};

/** What GitHub answers for `mergeable` until it has worked it out. */
const NOT_WORKED_OUT = 'UNKNOWN';
const notWorkedOutYet: ReadReading = translatedReading(() =>
  viewPayload(HEAD, { mergeable: NOT_WORKED_OUT }),
);
const settled: ReadReading = () => ok(settledReading());

const GH_FAILURE = 'gh not found';
const brokenGh: GhCommandExecutor = () => {
  throw new Error(GH_FAILURE);
};
const broken: ReadReading = translatedReading(brokenGh);

/** One merge of pull request 42 whose polls take `looks` in turn. */
async function mergeOver(looks: readonly ReadReading[], args: readonly string[] = []) {
  const said: string[] = [];
  const sink = { write: (chunk: string): boolean => said.push(chunk) > 0 };
  const github = scriptedGithub(GITHUB);
  const remaining = [...looks];
  const exit = await runMergeBotCli({
    args: ['merge', '--pr', '42', ...args],
    env: { HOME: '/test-home' },
    stdout: sink,
    stderr: sink,
    fetchImpl: github.fetchImpl,
    readFileImpl: () => Promise.resolve(privateKey),
    readConfigFileImpl: () =>
      JSON.stringify({ appSlug: 'jimbot-oakington-iii', appId: '4352989', repo: 'acme/widgets' }),
    repoRoot: '/repo',
    runGitImpl: () => 'worktree /repo\n',
    nowEpochSeconds: () => 1_800_000_000,
    nowIsoImpl: () => '2026-08-06T09:00:00Z',
    sleepImpl: () => Promise.resolve(),
    readReadingImpl: (options) => (remaining.shift() ?? notWorkedOutYet)(options),
  });
  const merged = writes(github.requests).some(
    ({ method, url }) => `${method} ${url}` === MERGE_CALL,
  );
  return { exit, merged, said: said.join('') };
}

describe('runMergeBotCli merge, at its first look', () => {
  it.each([
    ['one look', [notWorkedOutYet]],
    ['two looks', [notWorkedOutYet, notWorkedOutYet]],
  ])('waits %s for GitHub to work out the mergeability, then merges', async (_long, unanswered) => {
    const run = await mergeOver([...unanswered, settled]);

    expect(run).toMatchObject({ exit: 0, merged: true });
  });

  it('stops at once for any other failure, though the next look would have been sound', async () => {
    const run = await mergeOver([broken, settled]);

    expect(run).toMatchObject({ exit: 1, merged: false });
    expect(run.said).toContain(GH_FAILURE);
  });

  it('stops at once for any other failure after a wait in which no reading was completed', async () => {
    const run = await mergeOver([notWorkedOutYet, broken, settled]);

    expect(run).toMatchObject({ exit: 1, merged: false });
    expect(run.said).toContain(GH_FAILURE);
  });

  it('gives up when the poll budget ends and GitHub has still not answered', async () => {
    const run = await mergeOver([notWorkedOutYet, notWorkedOutYet, settled], ['--max-polls', '2']);

    expect(run).toMatchObject({ exit: 1, merged: false });
    expect(run.said).toContain(NOT_WORKED_OUT);
  });
});
