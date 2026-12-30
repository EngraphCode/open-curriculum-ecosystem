import { describe, expect, it } from 'vitest';

import type { GithubApiFetch } from './mint-installation-token.js';
import { readPullRequests } from './retire-pull-requests.js';
import { failureMessage } from './test-helpers/result-failure.js';
import {
  githubAnswering,
  parentless,
  parentPage,
  pullNode,
  pullPage,
  type PullRequestAnswers,
} from './test-helpers/retire-pull-requests-double.js';

/**
 * The reads of a branch's pull requests against GitHub's literal answers:
 * what a whole answer gives, and that every answer short of whole is a
 * failure and never an empty list.
 */

const SHA = 'a'.repeat(40);
const TOKEN = 'sekrit-read-token';

const read = (fetchImpl: GithubApiFetch, refWanted = (): boolean => true) =>
  readPullRequests(
    { fetchImpl, token: TOKEN, repo: { owner: 'acme', repoName: 'widgets' }, branch: 'feat/x' },
    refWanted,
  );

const forbidding: GithubApiFetch = () =>
  Promise.resolve({ status: 403, json: () => Promise.resolve({ message: 'Forbidden' }) });

/** The three lists whole, and one constant answer to the read of a kept head. */
const keptHeadAnswering =
  (status: number, body: unknown): GithubApiFetch =>
  (url, init) =>
    url.includes('/git/ref/')
      ? Promise.resolve({ status, json: () => Promise.resolve(body) })
      : answering({ from: pullPage([pullNode(7)]) })(url, init);

const answering = (answers: PullRequestAnswers): GithubApiFetch => githubAnswering({}, answers);

describe('readPullRequests', () => {
  it('reads each one from the branch, the kept head of the finished ones, and the open ones into it', async () => {
    const from = pullPage([
      pullNode(7),
      pullNode(8, { state: 'OPEN' }),
      pullNode(9, { state: 'MERGED', headRepository: { id: 'R_fork' } }),
      pullNode(10, { headRepository: null }),
    ]);
    const into = pullPage([
      pullNode(12, { state: 'OPEN', headRefName: 'feat/y', baseRefName: 'feat/x' }),
    ]);

    expect(await read(answering({ from, into, kept: new Map([['7', SHA]]) }))).toEqual({
      ok: true,
      value: {
        repositoryId: 'R_1',
        defaultBranch: { name: 'main', sha: '1'.repeat(40) },
        heads: [
          { number: 7, state: 'CLOSED', base: 'main', headRepository: 'same', keptHead: SHA },
          { number: 8, state: 'OPEN', base: 'main', headRepository: 'same', keptHead: undefined },
          { number: 9, state: 'MERGED', base: 'main', headRepository: 'other' },
          { number: 10, state: 'CLOSED', base: 'main', headRepository: 'unknown' },
        ],
        openInto: [12],
        parentHeads: [],
      },
    });
  });

  it('reads the further pages of a list', async () => {
    const result = await read(
      answering({
        from: pullPage([pullNode(7)], { totalCount: 2, next: 'c1' }),
        further: new Map([['c1', pullPage([pullNode(8, { state: 'OPEN' })], { totalCount: 2 })]]),
        kept: new Map([['7', SHA]]),
      }),
    );

    expect(result).toMatchObject({ ok: true, value: { heads: [{ number: 7 }, { number: 8 }] } });
  });

  it('reads the open ones in the parent, each with whether its head is in the repository of the bot', async () => {
    const parent = parentPage([
      pullNode(20, { state: 'OPEN' }),
      pullNode(21, { state: 'OPEN', headRepository: { id: 'R_parent' } }),
      pullNode(22, { state: 'OPEN', headRepository: null }),
    ]);

    expect(await read(answering({ parent }))).toMatchObject({
      ok: true,
      value: {
        parentHeads: [
          { number: 20, headRepository: 'same' },
          { number: 21, headRepository: 'other' },
          { number: 22, headRepository: 'unknown' },
        ],
      },
    });
  });

  it('leaves unread the refs that nothing rests on', async () => {
    const result = await read(answering({ from: pullPage([pullNode(7)]) }), () => false);

    expect(result).toMatchObject({ ok: true, value: { heads: [{ keptHead: undefined }] } });
  });

  const loop = pullPage([pullNode(7)], { totalCount: 2, next: 'c1' });
  it.each([
    { what: 'an empty body', answers: { from: {} } },
    { what: 'an unknown shape', answers: { from: { data: { repository: null } } } },
    { what: 'a null among the nodes', answers: { from: pullPage([null]) } },
    {
      what: 'a state it does not know',
      answers: { from: pullPage([pullNode(7, { state: 'X' })]) },
    },
    {
      what: 'errors beside the data',
      answers: { from: { ...pullPage([]), errors: [{ message: 'timed out' }] } },
    },
    {
      what: 'errors of an unknown shape beside the data',
      answers: { from: { ...pullPage([]), errors: [{}] } },
    },
    { what: 'fewer than GitHub counts', answers: { from: pullPage([], { totalCount: 1 }) } },
    {
      what: 'a pull request of another branch',
      answers: { from: pullPage([pullNode(7, { headRefName: 'feat/y' })]) },
    },
    { what: 'a further page that is missing', answers: { from: loop } },
    { what: 'pages without end', answers: { from: loop, further: new Map([['c1', loop]]) } },
    {
      what: 'a closed one among the open ones into it',
      answers: { into: pullPage([pullNode(7, { baseRefName: 'feat/x' })]) },
    },
    { what: 'no list of the ones into it', answers: { into: { data: null } } },
    { what: 'a fork whose parent GitHub does not give', answers: { parent: parentless(true) } },
    { what: 'no word of a parent', answers: { parent: pullPage([]) } },
    {
      what: 'fewer in the parent than GitHub counts',
      answers: { parent: parentPage([], { totalCount: 1 }) },
    },
    {
      what: 'a closed one among the open ones in the parent',
      answers: { parent: parentPage([pullNode(7)]) },
    },
    {
      what: 'one of another branch in the parent',
      answers: { parent: parentPage([pullNode(7, { state: 'OPEN', headRefName: 'feat/y' })]) },
    },
    {
      what: 'errors beside the parent',
      answers: { parent: { ...parentPage([]), errors: [{ message: 'timed out' }] } },
    },
    { what: 'no kept head for a finished one', answers: { from: pullPage([pullNode(7)]) } },
  ])('fails, never reading none, on $what', async ({ answers }) => {
    expect((await read(answering(answers))).ok).toBe(false);
  });

  it.each([
    { what: 'another ref', ref: 'refs/pull/8/head', type: 'commit' },
    { what: 'an object that is no commit', ref: 'refs/pull/7/head', type: 'tag' },
  ])('fails when the read of a kept head answers $what', async ({ ref, type }) => {
    const body = { ref, object: { type, sha: SHA } };

    expect((await read(keptHeadAnswering(200, body))).ok).toBe(false);
  });

  it('fails when two of the lists name different repositories', async () => {
    const parent = {
      data: {
        repository: { id: 'R_2', defaultBranchRef: null, isFork: false, parent: null },
      },
    };

    expect((await read(answering({ parent }))).ok).toBe(false);
  });

  it("gives GitHub's message on a kept head with nothing a terminal would obey", async () => {
    const refused = keptHeadAnswering(403, { message: 'For\u001Bbid\u202Eden' });

    expect(failureMessage(await read(refused))).toContain('Forbidden');
  });

  it('fails without the token in its message when GitHub refuses it', async () => {
    const message = failureMessage(await read(forbidding));

    expect(message).toContain('403');
    expect(message).not.toContain(TOKEN);
  });
});
