import { describe, expect, it } from 'vitest';

import {
  LOCAL_REVIEW_HEAD,
  localReviewBody,
  reviewedCommitLine,
  reviewerLine,
} from './local-review-format.js';
import { readLocalReviews } from './local-reviews.js';

/**
 * The local reviews a pull request carries, read from its comments: each
 * test writes a comment as the merge tool composes it (`localReviewBody`)
 * or as another hand might, and reads what the reading makes of it. The
 * surface proved is the reading's local-review field.
 */

const HEAD = 'a'.repeat(40);
const EARLIER = 'b'.repeat(40);
const ACCOUNT = 'el-graphael';
const REVIEWER = reviewerLine('code-expert');
const COMMIT = reviewedCommitLine(HEAD);

const REPORT = [
  '## Code Review Summary',
  '',
  '**Scope**: the merge tool',
  '',
  'No findings.',
  '',
  '**Verdict**: APPROVED',
].join('\n');

function comment(overrides: Partial<Parameters<typeof readLocalReviews>[0]['comments'][number]>) {
  return {
    id: 'IC_1',
    author: ACCOUNT,
    authorIsBot: true,
    body: localReviewBody({ reviewer: 'code-expert', commit: HEAD, report: REPORT }),
    createdAt: '2026-12-18T12:00:00Z',
    lastEdit: null,
    minimized: false,
    ...overrides,
  };
}

function read(
  comments: Parameters<typeof readLocalReviews>[0]['comments'],
  account: string | null = ACCOUNT,
) {
  return readLocalReviews({ comments, commits: [EARLIER, HEAD], headRefOid: HEAD, account });
}

describe('readLocalReviews', () => {
  it('reads a review the tool posted: the reviewer, the verdict and the commit it names', () => {
    expect(read([comment({})])).toStrictEqual({
      account: ACCOUNT,
      reviews: [
        {
          id: 'IC_1',
          reviewer: 'code-expert',
          verdict: 'APPROVED',
          commitOid: HEAD,
          reportedAt: '2026-12-18T12:00:00Z',
        },
      ],
      refused: [],
      dropped: [],
    });
  });

  it.each([
    ['APPROVED WITH SUGGESTIONS', 'APPROVED WITH SUGGESTIONS'],
    ['CHANGES REQUESTED', 'CHANGES REQUESTED'],
  ])('reads the verdict %s as itself, never as a shorter one', (stated, verdict) => {
    const report = REPORT.replace('**Verdict**: APPROVED', `**Verdict**: ${stated}`);
    const body = localReviewBody({ reviewer: 'code-expert', commit: HEAD, report });

    expect(read([comment({ body })]).reviews[0]?.verdict).toBe(verdict);
  });

  it('reads the comment of the App spelled as gh pr view and REST spell it', () => {
    expect(read([comment({ author: 'El-Graphael[bot]' })], 'app/el-graphael').reviews).toHaveLength(
      1,
    );
  });

  it.each([
    ['a person whose login is the App slug', { authorIsBot: false }],
    ['another App', { author: 'some-other-app' }],
  ])('does not read a comment with the head written by %s', (_who, overrides) => {
    expect(read([comment(overrides)])).toStrictEqual({
      account: ACCOUNT,
      reviews: [],
      refused: [],
      dropped: [],
    });
  });

  it('reads nothing when it is told no account', () => {
    expect(read([comment({})], null)).toStrictEqual({
      account: null,
      reviews: [],
      refused: [],
      dropped: [],
    });
  });

  it("does not read the tool's other comments", () => {
    const body = `**This pull request has not been reviewed (agent comment).**\n\n${REPORT}`;

    expect(read([comment({ body })]).reviews).toStrictEqual([]);
    expect(read([comment({ body })]).refused).toStrictEqual([]);
  });

  it('refuses a local review edited after it was posted, whoever edited it', () => {
    const edited = comment({ lastEdit: { at: '2026-12-18T12:30:00Z', by: ACCOUNT } });

    expect(read([edited])).toStrictEqual({
      account: ACCOUNT,
      reviews: [],
      refused: [
        {
          id: 'IC_1',
          reportedAt: '2026-12-18T12:30:00Z',
          precondition: 'edited after it was posted',
          quote: '**Reviewer:** `code-expert`',
          reviewer: 'code-expert',
        },
      ],
      dropped: [],
    });
  });

  it('refuses a local review minimised (hidden) on the pull request', () => {
    expect(read([comment({ minimized: true })]).refused).toStrictEqual([
      {
        id: 'IC_1',
        reportedAt: '2026-12-18T12:00:00Z',
        precondition: 'minimised (hidden) on the pull request',
        quote: '**Reviewer:** `code-expert`',
        reviewer: 'code-expert',
      },
    ]);
  });

  it('refuses a minimised review of an earlier commit, naming its reviewer, and reads it once visible', () => {
    const body = localReviewBody({ reviewer: 'code-expert', commit: EARLIER, report: REPORT });

    expect(read([comment({ body, minimized: true })]).refused).toStrictEqual([
      {
        id: 'IC_1',
        reportedAt: '2026-12-18T12:00:00Z',
        precondition: 'minimised (hidden) on the pull request',
        quote: '**Reviewer:** `code-expert`',
        reviewer: 'code-expert',
      },
    ]);
    expect(read([comment({ body })]).reviews.map((review) => review.commitOid)).toStrictEqual([
      EARLIER,
    ]);
  });

  it.each([
    ['does not end with its verdict line', `${REPORT}\n\nThanks.`],
    ['states a second verdict line', `**Verdict**: CHANGES REQUESTED\n${REPORT}`],
    ['states a verdict outside the closed set', REPORT.replace('APPROVED', 'APPROVED, mostly')],
    ['contains a carriage return', REPORT.replaceAll('\n', '\r\n')],
    ['contains an HTML comment opener (<!--)', `<!-- hidden -->\n${REPORT}`],
    ['names several reviewed commits', `**Reviewed commit:** \`${EARLIER}\`\n\n${REPORT}`],
  ])('refuses a report that %s', (precondition, report) => {
    const body = localReviewBody({ reviewer: 'code-expert', commit: HEAD, report });

    expect(read([comment({ body })]).refused.map((refused) => refused.precondition)).toStrictEqual([
      precondition,
    ]);
  });

  it('reads a local review naming a commit a rewritten history dropped as dropped, neither bound nor refused', () => {
    const dropped = 'c'.repeat(40);
    const body = localReviewBody({ reviewer: 'code-expert', commit: dropped, report: REPORT });

    expect(read([comment({ body })])).toStrictEqual({
      account: ACCOUNT,
      reviews: [],
      refused: [],
      dropped: [
        {
          id: 'IC_1',
          reviewer: 'code-expert',
          verdict: 'APPROVED',
          commitOid: dropped,
          reportedAt: '2026-12-18T12:00:00Z',
        },
      ],
    });
  });

  it('reads a local review of the head as bound to the pull request where the commit listing lacks the head', () => {
    const read = readLocalReviews({
      comments: [comment({})],
      commits: [EARLIER],
      headRefOid: HEAD,
      account: ACCOUNT,
    });

    expect(read.reviews.map((review) => review.commitOid)).toStrictEqual([HEAD]);
    expect(read.dropped).toStrictEqual([]);
  });

  it.each([
    [
      'a reviewer that is not a slug',
      [LOCAL_REVIEW_HEAD, '', reviewerLine('@someone'), COMMIT, ''],
    ],
    [
      'a short commit',
      [LOCAL_REVIEW_HEAD, '', REVIEWER, reviewedCommitLine(HEAD.slice(0, 10)), ''],
    ],
    [
      'a 64-digit object name',
      [LOCAL_REVIEW_HEAD, '', REVIEWER, reviewedCommitLine('a'.repeat(64)), ''],
    ],
    ['no blank line under the head', [LOCAL_REVIEW_HEAD, REVIEWER, COMMIT, '']],
  ])('refuses a head with %s', (_what, head) => {
    const body = [...head, REPORT].join('\n');

    expect(read([comment({ body })]).refused[0]?.precondition).toBe(
      'does not carry the fixed head',
    );
  });

  it('names no reviewer on a refused comment whose head does not parse, minimised or not', () => {
    const body = [LOCAL_REVIEW_HEAD, '', reviewerLine('@someone'), COMMIT, '', REPORT].join('\n');

    expect(read([comment({ body }), comment({ body, minimized: true })]).refused).toStrictEqual([
      {
        id: 'IC_1',
        reportedAt: '2026-12-18T12:00:00Z',
        precondition: 'does not carry the fixed head',
        quote: '**Reviewer:** `@someone`',
        reviewer: null,
      },
      {
        id: 'IC_1',
        reportedAt: '2026-12-18T12:00:00Z',
        precondition: 'minimised (hidden) on the pull request',
        quote: '**Reviewer:** `@someone`',
        reviewer: null,
      },
    ]);
  });
});
