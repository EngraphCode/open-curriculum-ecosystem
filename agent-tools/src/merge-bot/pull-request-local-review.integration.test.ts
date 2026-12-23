import { err } from '@oaknational/result';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { readLocalReviews } from '../pr-watch/local-reviews.js';
import type { PushMint } from './push-mint.js';
import { writes, type GithubScript } from './test-helpers/github-fetch-double.js';
import {
  API,
  MINT_UNREACHED,
  mintRecording,
  runPullRequest,
  type PullRequestRun,
} from './test-helpers/pull-request-cli-double.js';

/**
 * `merge-bot pull-request local-review` at the front door, over injected
 * seams: GitHub a script, the mint a fake, the report a file in a map. What
 * is proven: the comment posted is the fixed head stating the commit the
 * poster names as read, then the report whole, and it reads back as a local
 * review of that commit; a review of an earlier commit is posted as that; a
 * commit the pull request does not hold, or cannot be shown to hold, posts
 * nothing; every refusal the report or the flags alone decide is made before
 * the mint; a machine-local-path policy the reader cannot read fails the verb
 * before the mint (the reader is injected, so the policy loader's own catch
 * is not proven here); and a pull request that is not open refuses with
 * nothing posted.
 */

const HEAD = 'c'.repeat(40);
const EARLIER = 'b'.repeat(40);
const REPORT_FILE = '/srv/repo/.agent/state/review.md';
const REPORT = ['## Code Review Summary', '', 'No findings.', '', '**Verdict**: APPROVED'].join(
  '\n',
);
/** The comment the verb posts, as GitHub receives it. */
const postedSchema = z.object({ body: z.string() });

/** As many commits as GitHub lists of a long pull request, none of them one a case asks about. */
const CUT_SHORT = Array.from({ length: 250 }, (_, index) => String(index).padStart(40, '0'));

/** Pull request 42 as GitHub holds it: `count` commits, of which it lists `listed`. */
interface Pull {
  readonly state: string;
  readonly count: number;
  readonly listed: readonly string[];
}

const OPEN: Pull = { state: 'open', count: 2, listed: [EARLIER, HEAD] };

/** GitHub with pull request 42 as given, its head HEAD, accepting a comment. */
function github(pull: Pull): GithubScript {
  return (request) => {
    const url = new URL(request.url);
    const line = `${request.method} ${url.origin}${url.pathname}`;
    if (line === `GET ${API}/pulls/42`) {
      return {
        status: 200,
        body: { state: pull.state, head: { sha: HEAD }, commits: pull.count },
      };
    }
    if (line === `GET ${API}/pulls/42/commits`) {
      const size = Number(url.searchParams.get('per_page'));
      const end = Number(url.searchParams.get('page')) * size;
      const listed = pull.listed.slice(end - size, end);
      return { status: 200, body: listed.map((sha) => ({ sha })) };
    }
    return line === `POST ${API}/issues/42/comments`
      ? { status: 201, body: { id: 9002, html_url: `${API}/pull/42#issuecomment-9002` } }
      : undefined;
  };
}

function run(
  options: {
    readonly report?: string;
    readonly pull?: Pull;
    readonly commit?: string;
    readonly mint?: PushMint;
  } = {},
) {
  const flags = ['--pr', '42', '--reviewer', 'code-expert', '--file', REPORT_FILE, '--json'];
  return runPullRequest(['local-review', ...flags, '--commit', options.commit ?? HEAD], {
    files: { [REPORT_FILE]: options.report ?? REPORT },
    script: github(options.pull ?? OPEN),
    ...(options.mint === undefined ? {} : { mint: options.mint }),
  });
}

/** The local reviews the merge tool reads in what a run posted, on a pull request of EARLIER then HEAD. */
function readBack(posted: PullRequestRun) {
  const { body } = postedSchema.parse(writes(posted.requests)[0]?.body);
  return readLocalReviews({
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
    commits: [EARLIER, HEAD],
    headRefOid: HEAD,
    account: 'jimbot-oakington-iii',
  });
}

describe('merge-bot pull-request local-review', () => {
  it('posts the report under the fixed head, stating the commit read, at the conversation scope', async () => {
    const recording = mintRecording();
    const result = await run({ mint: recording.mint });

    expect(result.exit).toBe(0);
    expect(JSON.parse(result.out)).toStrictEqual({
      kind: 'local-review-posted',
      pr: 42,
      commit: HEAD,
      head: HEAD,
      commentId: 9002,
      url: `${API}/pull/42#issuecomment-9002`,
    });
    expect(recording.scopes).toStrictEqual(['pull-request-conversation']);
    expect(writes(result.requests)[0]?.body).toStrictEqual({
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

  it.each([
    ['the head', HEAD, OPEN],
    ['an earlier commit', EARLIER, OPEN],
    [
      'the head, where the listing is cut short before it',
      HEAD,
      { state: 'open', count: 300, listed: CUT_SHORT },
    ],
    [
      'an earlier commit on a later page of a listing cut short',
      EARLIER,
      { state: 'open', count: 300, listed: CUT_SHORT.with(150, EARLIER) },
    ],
  ])(
    'posts a review of %s, which reads back as one of that commit',
    async (_case, commit, pull) => {
      const result = await run({ commit, pull });

      expect(result.exit).toBe(0);
      expect(JSON.parse(result.out)).toMatchObject({ commit, head: HEAD });
      expect(
        readBack(result).reviews.map((review) => [
          review.reviewer,
          review.verdict,
          review.commitOid,
        ]),
      ).toStrictEqual([['code-expert', 'APPROVED', commit]]);
    },
  );

  it('refuses a commit the pull request does not hold, naming the head and posting nothing', async () => {
    const result = await run({ commit: 'e'.repeat(40) });

    expect(result.exit).toBe(3);
    expect(result.err).toContain('not a commit of pull request #42');
    expect(result.err).toContain(HEAD);
    expect(writes(result.requests)).toStrictEqual([]);
  });

  it('fails with exit 1, posting nothing, when the listing is cut short and the commit is not in it', async () => {
    const result = await run({
      commit: 'e'.repeat(40),
      pull: { state: 'open', count: 300, listed: CUT_SHORT },
    });

    expect(result.exit).toBe(1);
    expect(result.err).toContain('250 of its 300 commits');
    expect(writes(result.requests)).toStrictEqual([]);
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

  it('refuses a pull request that is not open, posting nothing', async () => {
    const result = await run({ pull: { ...OPEN, state: 'closed' } });

    expect(result.exit).toBe(3);
    expect(result.err).toContain('pull request #42 is not open');
    expect(writes(result.requests)).toStrictEqual([]);
  });

  it('fails with exit 1, minting nothing, when the machine-local-path policy cannot be read', async () => {
    const result = await runPullRequest(
      [
        'local-review',
        '--pr',
        '42',
        '--reviewer',
        'code-expert',
        '--commit',
        HEAD,
        '--file',
        REPORT_FILE,
      ],
      {
        files: { [REPORT_FILE]: REPORT },
        script: github(OPEN),
        mint: MINT_UNREACHED,
        overrides: {
          machineLocalPatternsImpl: () =>
            Promise.resolve(err(new Error('cannot read the machine-local-path policy: ENOENT'))),
        },
      },
    );

    expect(result.exit).toBe(1);
    expect(result.err).toContain('cannot read the machine-local-path policy: ENOENT');
    expect(result.requests).toStrictEqual([]);
  });

  it.each([
    ['no commit', [], '--commit is required'],
    ['a short commit id', ['--commit', HEAD.slice(0, 12)], '--commit needs a full commit id'],
    [
      'a commit id in upper case',
      ['--commit', HEAD.toUpperCase()],
      '--commit needs a full commit id',
    ],
  ])('refuses %s as a usage error, minting nothing', async (_case, commit, reason) => {
    const result = await runPullRequest(
      ['local-review', '--pr', '42', '--reviewer', 'code-expert', '--file', REPORT_FILE, ...commit],
      { files: { [REPORT_FILE]: REPORT }, mint: MINT_UNREACHED },
    );

    expect(result.exit).toBe(2);
    expect(result.err).toContain(reason);
  });

  it.each([['@someone'], ['Code-Expert'], ['code expert']])(
    'refuses the reviewer name %j as a usage error',
    async (reviewer) => {
      const result = await runPullRequest(
        [
          'local-review',
          '--pr',
          '42',
          '--reviewer',
          reviewer,
          '--commit',
          HEAD,
          '--file',
          REPORT_FILE,
        ],
        { mint: MINT_UNREACHED },
      );

      expect(result.exit).toBe(2);
      expect(result.err).toContain('--reviewer must be a lowercase slug');
    },
  );
});
