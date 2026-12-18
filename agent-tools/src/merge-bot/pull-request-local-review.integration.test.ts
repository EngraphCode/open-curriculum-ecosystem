import { err } from '@oaknational/result';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { readLocalReviews } from '../pr-watch/local-reviews.js';
import type { GitExecutor } from './git-executor.js';
import type { PushMint } from './push-mint.js';
import { requestLines, writes, type GithubScript } from './test-helpers/github-fetch-double.js';
import {
  API,
  MINT_UNREACHED,
  mintRecording,
  runPullRequest,
} from './test-helpers/pull-request-cli-double.js';

/**
 * `merge-bot pull-request local-review` at the front door, over injected
 * seams: GitHub a script, the mint a fake, the report a file in a map, git's
 * answer for HEAD a constant. What is proven: the comment posted is the
 * fixed head stating HEAD's full commit, then the report whole, and it reads
 * back as a local review of that commit; every refusal the report alone
 * decides is made before the mint; a machine-local-path policy the reader
 * cannot read fails the verb before the mint (the reader is injected, so
 * the policy loader's own catch is not proven here); and a pull request
 * that is not open, or whose head is not HEAD, refuses with nothing
 * posted.
 */

const HEAD = 'c'.repeat(40);
const REPORT_FILE = '/srv/repo/.agent/state/review.md';
const REPORT = ['## Code Review Summary', '', 'No findings.', '', '**Verdict**: APPROVED'].join(
  '\n',
);
/** The comment the verb posts, as GitHub receives it. */
const postedSchema = z.object({ body: z.string() });

const ARGS = ['local-review', '--pr', '42', '--reviewer', 'code-expert', '--file', REPORT_FILE];

/** git answering `rev-parse` with the commit given. */
function gitAt(commit: string, status = 0): GitExecutor {
  return () => ({
    status,
    signal: null,
    stdout: `${commit}\n`,
    stderr: status === 0 ? '' : 'fatal',
  });
}

/** GitHub with pull request 42 in the state given, accepting a comment. */
function github(pull: { readonly state: string; readonly sha: string }): GithubScript {
  return (request) => {
    const line = `${request.method} ${request.url}`;
    if (line === `GET ${API}/pulls/42`) {
      return { status: 200, body: { state: pull.state, head: { sha: pull.sha } } };
    }
    return line === `POST ${API}/issues/42/comments`
      ? { status: 201, body: { id: 9002, html_url: `${API}/pull/42#issuecomment-9002` } }
      : undefined;
  };
}

function run(options: {
  readonly report?: string;
  readonly pull?: { readonly state: string; readonly sha: string };
  readonly git?: GitExecutor;
  readonly mint?: PushMint;
}) {
  return runPullRequest([...ARGS, '--json'], {
    files: { [REPORT_FILE]: options.report ?? REPORT },
    script: github(options.pull ?? { state: 'open', sha: HEAD }),
    overrides: { gitExecutor: options.git ?? gitAt(HEAD) },
    ...(options.mint === undefined ? {} : { mint: options.mint }),
  });
}

describe('merge-bot pull-request local-review', () => {
  it('posts the report under the fixed head, stating HEAD, at the conversation scope', async () => {
    const recording = mintRecording();
    const result = await run({ mint: recording.mint });

    expect(result.exit).toBe(0);
    expect(JSON.parse(result.out)).toStrictEqual({
      kind: 'local-review-posted',
      pr: 42,
      commit: HEAD,
      commentId: 9002,
      url: `${API}/pull/42#issuecomment-9002`,
    });
    expect(recording.scopes).toStrictEqual(['pull-request-conversation']);
    const posted = writes(result.requests)[0]?.body;
    expect(posted).toStrictEqual({
      body: [
        '**Local review (agent comment)**',
        '',
        '**Reviewer:** `code-expert`',
        `**Reviewed commit:** \`${HEAD}\``,
        '',
        REPORT,
      ].join('\n'),
    });
  });

  it('posts a comment the merge tool reads as a local review of HEAD', async () => {
    const result = await run({});
    const { body } = postedSchema.parse(writes(result.requests)[0]?.body);

    const read = readLocalReviews({
      comments: [
        {
          id: 'IC',
          author: 'jimbot-oakington-iii[bot]',
          authorIsBot: true,
          body,
          createdAt: '',
          lastEdit: null,
          minimized: false,
        },
      ],
      commits: [HEAD],
      headRefOid: HEAD,
      account: 'jimbot-oakington-iii',
    });

    expect(
      read.reviews.map((review) => [review.reviewer, review.verdict, review.commitOid]),
    ).toStrictEqual([['code-expert', 'APPROVED', HEAD]]);
  });

  it.each([
    ['write a scoped package or a doc tag without the sign', `cc @someone\n\n${REPORT}`],
    ['does not end with its verdict line', 'No findings.'],
    ['states a second verdict line', `**Verdict**: CHANGES REQUESTED\n${REPORT}`],
    ['states a verdict outside the closed set', REPORT.replace('APPROVED', 'LGTM')],
    ['contains a carriage return', REPORT.replaceAll('\n', '\r\n')],
    ['would not read back as a review', `**Reviewed commit:** \`${'d'.repeat(40)}\`\n${REPORT}`],
    ['is empty', '  \n'],
    ['contains the home directory', `See /test-home/notes.md.\n\n${REPORT}`],
    ["contains the checkout's absolute root", `See /srv/repo/src/a.ts.\n\n${REPORT}`],
    [
      'contains a user-home or machine-temp path',
      `See ${['', 'home', 'someone'].join('/')}/a.ts.\n\n${REPORT}`,
    ],
  ])('refuses a report that %s before the mint, posting nothing', async (refusal, report) => {
    const result = await run({ report, mint: MINT_UNREACHED });

    expect(result.exit).toBe(3);
    expect(JSON.parse(result.out)).toMatchObject({ kind: 'refused' });
    expect(result.err).toContain(refusal);
    expect(result.requests).toStrictEqual([]);
  });

  it('names the kind of a machine-local path in a report, and not the path', async () => {
    const result = await run({
      report: `See /test-home/notes.md.\n\n${REPORT}`,
      mint: MINT_UNREACHED,
    });

    expect(result.err).not.toContain('/test-home');
  });

  it.each([
    [
      'its head is another commit',
      { state: 'open', sha: 'e'.repeat(40) },
      'the head of pull request #42 is eeee',
    ],
    ['it is not open', { state: 'closed', sha: HEAD }, 'pull request #42 is not open'],
  ])('refuses a pull request when %s, posting nothing', async (_case, pull, reason) => {
    const result = await run({ pull });

    expect(result.exit).toBe(3);
    expect(result.err).toContain(reason);
    expect(requestLines(result.requests)).toStrictEqual([`GET ${API}/pulls/42`]);
  });

  it('fails with exit 1, minting nothing, when HEAD cannot be read', async () => {
    const result = await run({ git: gitAt('', 128), mint: MINT_UNREACHED });

    expect(result.exit).toBe(1);
    expect(result.err).toContain('cannot read the commit HEAD names');
    expect(result.requests).toStrictEqual([]);
  });

  it('fails with exit 1, minting nothing, when the machine-local-path policy cannot be read', async () => {
    const result = await runPullRequest([...ARGS, '--json'], {
      files: { [REPORT_FILE]: REPORT },
      script: github({ state: 'open', sha: HEAD }),
      mint: MINT_UNREACHED,
      overrides: {
        gitExecutor: gitAt(HEAD),
        machineLocalPatternsImpl: () =>
          Promise.resolve(err(new Error('cannot read the machine-local-path policy: ENOENT'))),
      },
    });

    expect(result.exit).toBe(1);
    expect(result.err).toContain('cannot read the machine-local-path policy: ENOENT');
    expect(result.requests).toStrictEqual([]);
  });

  it.each([['@someone'], ['Code-Expert'], ['code expert']])(
    'refuses the reviewer name %j as a usage error',
    async (reviewer) => {
      const result = await runPullRequest(
        ['local-review', '--pr', '42', '--reviewer', reviewer, '--file', REPORT_FILE],
        { mint: MINT_UNREACHED },
      );

      expect(result.exit).toBe(2);
      expect(result.err).toContain('--reviewer must be a lowercase slug');
    },
  );
});
