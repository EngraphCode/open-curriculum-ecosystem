import { describe, expect, it } from 'vitest';

import { runMergeExecution } from './merge.js';
import type { GithubApiFetch } from './mint-installation-token.js';
import { makeInput } from './test-helpers/merge-execution-input.js';
import { settledReading } from './test-helpers/pr-state-reading.js';
import { failureMessage } from './test-helpers/result-failure.js';
import { answeringSignOff } from './test-helpers/sign-off-answer.js';

/**
 * A merge with no review, on the caller's stated reason, over injected
 * ports (no process, no network). What is proven: the reason is posted on
 * the pull request BEFORE the merge call, a failed post stops the merge,
 * the merged outcome says the merge had no review, and a pull request that
 * has a review is merged as reviewed with nothing posted. The reason stands
 * in only where the pull request shows no review and none requested or under
 * way, and a refusal says what stood in the way.
 */

const REASON = 'Records only: one date in one plan.';

/** When a review, a request or a summary in these readings was posted. */
const POSTED_AT = '2026-08-06T08:30:00Z';

const COPILOT = 'copilot-pull-request-reviewer';
const CODEX = 'chatgpt-codex-connector';

/** Codex's summary comment whose Code Review row reads running. */
const CODEX_ROW_RUNNING = {
  id: 'IC_summary',
  author: CODEX,
  reportedAt: POSTED_AT,
  precondition: 'names a code review still running',
  quote: '📝 **Code Review** | **Running** | `abc123d`',
} as const;

/** Green on everything, reviewed by nobody, nobody asked. */
const unreviewed = (): ReturnType<typeof settledReading> =>
  settledReading({ author: 'a-person', expectedReviewers: [], reviews: [] });

const COMMENT = 'POST /issues/42/comments';
const MERGE = 'PUT /pulls/42/merge';
const REPO_URL = 'https://api.github.com/repos/acme/widgets';

/** The base branch's rules, requiring two contexts by name. */
const RULES = [
  {
    type: 'required_status_checks',
    parameters: {
      required_status_checks: [{ context: 'run-quality-gates' }, { context: 'CodeQL' }],
    },
  },
];

/** What the port answers one URL with, given the statuses a case sets. */
function answerFor(
  url: string,
  statuses: { readonly comment: number; readonly merge: number },
): { status: number; body: unknown } {
  if (url.endsWith('/issues/42/comments')) {
    return statuses.comment === 201
      ? { status: 201, body: { id: 9100, html_url: 'https://example.invalid/pull/42#c9100' } }
      : { status: statuses.comment, body: { message: 'boom' } };
  }
  if (url.endsWith('/pulls/42/merge')) {
    return statuses.merge === 200
      ? { status: 200, body: { merged: true, sha: 'mergesha1' } }
      : { status: statuses.merge, body: { message: 'Head branch was modified' } };
  }
  if (url.endsWith('/pulls/42')) {
    return { status: 200, body: { base: { ref: 'main' } } };
  }
  if (url.includes('/rules/branches/main')) {
    return { status: 200, body: /[&?]page=1\b/u.test(url) ? RULES : [] };
  }
  return { status: 200, body: { allow_merge_commit: true } };
}

/** A fetch port recording each call's method and path in order, and each JSON body. */
function recordingFetch(statuses: { comment?: number; merge?: number } = {}): {
  fetchImpl: GithubApiFetch;
  lines: string[];
  bodyOf: (suffix: string) => unknown;
} {
  const lines: string[] = [];
  const bodies = new Map<string, unknown>();
  const fetchImpl: GithubApiFetch = (url, init) => {
    const [path = ''] = url.replace(REPO_URL, '').split('?');
    lines.push(`${init.method} ${path}`);
    if (init.body !== undefined) {
      bodies.set(url, JSON.parse(init.body));
    }
    const answer = answerFor(url, {
      comment: statuses.comment ?? 201,
      merge: statuses.merge ?? 200,
    });
    return Promise.resolve({ status: answer.status, json: () => Promise.resolve(answer.body) });
  };
  const bodyOf = (suffix: string): unknown =>
    [...bodies.entries()].find(([url]) => url.endsWith(suffix))?.[1];
  return { fetchImpl: answeringSignOff(fetchImpl), lines, bodyOf };
}

/** The verdict a refusal fired on, or a string no assertion expects. */
function refusedOn(outcome: Awaited<ReturnType<typeof runMergeExecution>>): string {
  if (!outcome.ok) {
    return `(failed: ${outcome.error.message})`;
  }
  return outcome.value.kind === 'refused'
    ? (outcome.value.verdictState ?? '(before the verdict)')
    : '(merged)';
}

describe('runMergeExecution, a merge with no review', () => {
  it('posts the reason on the pull request, then merges, and says so in the outcome', async () => {
    const github = recordingFetch();

    const outcome = await runMergeExecution(
      makeInput(unreviewed(), github.fetchImpl, { noReviewReason: REASON }),
    );

    expect(outcome).toMatchObject({ ok: true, value: { kind: 'merged', sha: 'mergesha1' } });
    const comment = github.lines.indexOf('POST /issues/42/comments');
    const merge = github.lines.indexOf('PUT /pulls/42/merge');
    expect(comment).toBeGreaterThanOrEqual(0);
    expect(merge).toBeGreaterThan(comment);
    expect(JSON.stringify(github.bodyOf('/issues/42/comments'))).toContain(REASON);
    expect(JSON.stringify(outcome)).toContain('merged with no review');
    expect(JSON.stringify(outcome)).toContain('9100');
  });

  it('refuses the same pull request with no reason given, posting and merging nothing', async () => {
    const github = recordingFetch();

    const outcome = await runMergeExecution(makeInput(unreviewed(), github.fetchImpl));

    expect(outcome).toMatchObject({
      ok: true,
      value: { kind: 'refused', verdictState: 'SILENT-WAIT-NO-REVIEWER' },
    });
    expect(github.lines).not.toContain('POST /issues/42/comments');
    expect(github.lines).not.toContain('PUT /pulls/42/merge');
  });

  it.each([
    {
      holds: 'a review requested of a second reviewer is unfinished',
      reading: settledReading({
        author: 'a-person',
        expectedReviewers: ['copilot-pull-request-reviewer', 'claude'],
        reviewRequests: ['claude'],
      }),
      verdict: 'WAITING-REVIEW-REQUESTED',
    },
    {
      holds: 'a review run is in flight before anybody has reviewed',
      reading: settledReading({
        author: 'a-person',
        expectedReviewers: [],
        reviews: [],
        reviewRuns: {
          kind: 'read',
          runs: [
            { id: 'r1', name: 'review', createdAt: '2026-08-06T08:59:00Z', completedAt: null },
          ],
        },
      }),
      verdict: 'WAITING-REVIEW-RUN-LIVE',
    },
    {
      holds: 'a check is red',
      reading: settledReading({
        author: 'a-person',
        expectedReviewers: [],
        reviews: [],
        checks: { total: 3, passed: 2, failed: 1, pending: 0 },
        namedChecks: [{ name: 'lint', bucket: 'failed', completedAt: null }],
        checksGreenAt: null,
      }),
      verdict: 'CHECKS-RED',
    },
    {
      holds: 'the review runs could not be read, so a review may be running unseen',
      reading: settledReading({
        author: 'a-person',
        expectedReviewers: [],
        reviews: [],
        reviewRuns: { kind: 'unavailable', reason: 'the host has no run listing' },
      }),
      verdict: 'SILENT-WAIT-NO-REVIEWER',
    },
    {
      holds: 'the review-run listing is truncated, so a review may be running unseen',
      reading: settledReading({
        author: 'a-person',
        expectedReviewers: [],
        reviews: [],
        reviewRuns: { kind: 'read', runs: [], truncated: true },
      }),
      verdict: 'SILENT-WAIT-NO-REVIEWER',
    },
    {
      holds: 'a review thread is open',
      reading: settledReading({
        author: 'a-person',
        expectedReviewers: [],
        reviews: [],
        reviewThreads: { total: 2, unresolved: 1 },
      }),
      verdict: 'THREADS-OPEN',
    },
    {
      holds: 'the bot’s own pull request has a required context the tip has not reported',
      reading: settledReading({
        author: 'app/acme-bot',
        expectedReviewers: [],
        reviews: [],
        namedChecks: [{ name: 'CodeQL', bucket: 'passed', completedAt: null }],
        checks: { total: 1, passed: 1, failed: 0, pending: 0 },
      }),
      verdict: 'CHECKS-RUNNING',
    },
  ])(
    'refuses with a reason given while $holds, posting and merging nothing',
    async ({ reading, verdict }) => {
      const github = recordingFetch();

      const outcome = await runMergeExecution(
        makeInput(reading, github.fetchImpl, { noReviewReason: REASON }),
      );

      expect(refusedOn(outcome)).toBe(verdict);
      expect(github.lines).not.toContain(COMMENT);
      expect(github.lines).not.toContain(MERGE);
    },
  );

  it('reads no branch rules for the bot’s own pull request when a reviewer owes a round: the reason cannot apply', async () => {
    const github = recordingFetch();
    const reading = settledReading({
      author: 'app/acme-bot',
      expectedReviewers: ['copilot-pull-request-reviewer', 'claude'],
      reviewRequests: ['claude'],
    });

    const outcome = await runMergeExecution(
      makeInput(reading, github.fetchImpl, { noReviewReason: REASON }),
    );

    expect(refusedOn(outcome)).toBe('WAITING-REVIEW-REQUESTED');
    expect(github.lines).not.toContain('GET /rules/branches/main');
  });

  it('records that the pull request was not reviewed, which stays true if a person had been asked', async () => {
    const github = recordingFetch();

    await runMergeExecution(makeInput(unreviewed(), github.fetchImpl, { noReviewReason: REASON }));

    const body = JSON.stringify(github.bodyOf('/issues/42/comments'));
    expect(body).toContain('has not been reviewed');
    expect(body).not.toContain('No review was requested');
  });

  it('merges the bot’s own unreviewed pull request once every required context is green by name', async () => {
    const github = recordingFetch();
    const reading = settledReading({
      author: 'app/acme-bot',
      expectedReviewers: [],
      reviews: [],
      namedChecks: [
        { name: 'run-quality-gates', bucket: 'passed', completedAt: null },
        { name: 'CodeQL', bucket: 'passed', completedAt: null },
      ],
      checks: { total: 2, passed: 2, failed: 0, pending: 0 },
    });

    const outcome = await runMergeExecution(
      makeInput(reading, github.fetchImpl, { noReviewReason: REASON }),
    );

    expect(outcome).toMatchObject({ ok: true, value: { kind: 'merged' } });
    expect(github.lines).toContain('GET /rules/branches/main');
    expect(github.lines.indexOf(COMMENT)).toBeLessThan(github.lines.indexOf(MERGE));
  });

  it('fails, with the reason posted once, when the tip moved before the merge call', async () => {
    const github = recordingFetch({ merge: 409 });

    const outcome = await runMergeExecution(
      makeInput(unreviewed(), github.fetchImpl, { noReviewReason: REASON }),
    );

    expect(failureMessage(outcome)).toContain('409');
    expect(github.lines.filter((line) => line === COMMENT)).toHaveLength(1);
  });

  it('does not merge when the reason cannot be posted', async () => {
    const github = recordingFetch({ comment: 500 });

    const outcome = await runMergeExecution(
      makeInput(unreviewed(), github.fetchImpl, { noReviewReason: REASON }),
    );

    expect(failureMessage(outcome)).toContain('500');
    expect(github.lines).not.toContain('PUT /pulls/42/merge');
  });

  it.each([
    { what: 'an approval with an empty body', author: 'a-colleague', state: 'APPROVED', body: '' },
    { what: 'a comment on a line', author: 'a-colleague', state: 'COMMENTED', body: '' },
    { what: 'the reader’s own draft', author: 'a-reader', state: 'PENDING', body: 'Half.' },
    { what: 'a review by a deleted account', author: 'unknown', state: 'COMMENTED', body: 'No.' },
  ])(
    'refuses when the reviewer set is empty and the pull request still carries $what',
    async ({ author, state, body }) => {
      const github = recordingFetch();
      const review = { author, state, body, commitOid: 'c0ffee', submittedAt: POSTED_AT };
      const reading = settledReading({
        author: 'a-person',
        expectedReviewers: [],
        reviews: [review],
      });

      const outcome = await runMergeExecution(
        makeInput(reading, github.fetchImpl, { noReviewReason: REASON }),
      );

      expect(refusedOn(outcome)).toBe('SILENT-WAIT-NO-REVIEWER');
      expect(JSON.stringify(outcome)).toContain(`review by another account (${author})`);
      expect(github.lines).not.toContain(COMMENT);
      expect(github.lines).not.toContain(MERGE);
    },
  );

  it('refuses on a change request, whose body reads like a skip notice, before any reason stands in', async () => {
    const github = recordingFetch();
    const review = {
      author: 'a-colleague',
      state: 'CHANGES_REQUESTED',
      body: 'I was unable to review the migration. Do not merge this.',
      commitOid: 'c0ffee',
      submittedAt: POSTED_AT,
    };
    const reading = settledReading({
      author: 'a-person',
      expectedReviewers: [],
      reviews: [review],
    });

    const outcome = await runMergeExecution(
      makeInput(reading, github.fetchImpl, { noReviewReason: REASON }),
    );

    expect(refusedOn(outcome)).toBe('CHANGES-REQUESTED');
    expect(github.lines).not.toContain(COMMENT);
    expect(github.lines).not.toContain(MERGE);
  });

  it('merges past a review bot’s skip notice: a notice that no review occurred is no review', async () => {
    const github = recordingFetch();
    const notice = {
      author: 'claude',
      state: 'COMMENTED',
      body: 'Code review skipped: your organization has no extra usage available.',
      commitOid: 'c0ffee',
      submittedAt: POSTED_AT,
    };
    const reading = settledReading({
      author: 'a-person',
      expectedReviewers: [],
      reviews: [notice],
    });

    const outcome = await runMergeExecution(
      makeInput(reading, github.fetchImpl, { noReviewReason: REASON }),
    );

    expect(outcome).toMatchObject({ ok: true, value: { kind: 'merged' } });
  });

  it('says why the reason cannot stand in when a reviewer exists', async () => {
    const github = recordingFetch();
    const reading = settledReading({
      author: 'a-person',
      expectedReviewers: ['copilot-pull-request-reviewer', 'claude'],
    });

    const outcome = await runMergeExecution(
      makeInput(reading, github.fetchImpl, { noReviewReason: REASON }),
    );

    expect(JSON.stringify(outcome)).toContain('cannot stand in for a review');
    expect(JSON.stringify(outcome)).toContain('copilot-pull-request-reviewer, claude');
  });

  it('merges when nothing is requested and nothing is under way', async () => {
    const github = recordingFetch();

    const outcome = await runMergeExecution(
      makeInput(unreviewed(), github.fetchImpl, { noReviewReason: REASON }),
    );

    expect(outcome).toMatchObject({ ok: true, value: { kind: 'merged' } });
    expect(github.lines.indexOf(COMMENT)).toBeLessThan(github.lines.indexOf(MERGE));
  });

  it.each([
    {
      holds: 'a review requested of a person is unfinished',
      reading: settledReading({
        author: 'a-person',
        expectedReviewers: ['a-colleague'],
        reviews: [],
        reviewRequests: ['a-colleague'],
      }),
      verdict: 'WAITING-REVIEW-REQUESTED',
      says: 'a reviewer exists (a-colleague)',
    },
    {
      holds: 'a round asked of Codex is unanswered',
      reading: settledReading({
        author: 'a-person',
        expectedReviewers: [CODEX],
        reviews: [],
        roundRequests: [{ reviewer: CODEX, at: POSTED_AT }],
      }),
      verdict: 'WAITING-REVIEW-REQUESTED',
      says: `a reviewer exists (${CODEX})`,
    },
    {
      holds: 'Copilot’s review check is running on the tip',
      reading: settledReading({
        author: 'a-person',
        expectedReviewers: [],
        reviews: [],
        namedChecks: [
          { name: 'lint', bucket: 'passed', completedAt: POSTED_AT },
          { name: COPILOT, bucket: 'pending', completedAt: null },
        ],
        checks: { total: 2, passed: 1, failed: 0, pending: 1 },
        checksGreenAt: null,
      }),
      verdict: 'CHECKS-RUNNING',
      says: `a review is under way (${COPILOT})`,
    },
    {
      holds: 'a review requested of a team is pending',
      reading: settledReading({
        author: 'a-person',
        expectedReviewers: [],
        reviews: [],
        teamRequests: ['platform-team'],
      }),
      verdict: 'WAITING-REVIEW-REQUESTED',
      says: 'a review is requested of the team platform-team',
    },
    {
      holds: 'Codex has commented with its summary row running, which makes it a reviewer',
      reading: settledReading({
        author: 'a-person',
        expectedReviewers: [CODEX],
        reviews: [],
        completionComments: { reviews: [], refused: [CODEX_ROW_RUNNING], notices: [] },
      }),
      verdict: 'WAITING-REVIEW-RUN-LIVE',
      says: `a reviewer exists (${CODEX})`,
    },
  ])(
    'refuses with a reason given while $holds, and says what stood in the way',
    async ({ reading, verdict, says }) => {
      const github = recordingFetch();

      const outcome = await runMergeExecution(
        makeInput(reading, github.fetchImpl, { noReviewReason: REASON }),
      );

      expect(refusedOn(outcome)).toBe(verdict);
      expect(JSON.stringify(outcome)).toContain(`cannot stand in for a review: ${says}`);
      expect(github.lines).not.toContain(COMMENT);
      expect(github.lines).not.toContain(MERGE);
    },
  );

  it('merges a reviewed pull request as reviewed, posting nothing, when a reason is also given', async () => {
    const github = recordingFetch();

    const outcome = await runMergeExecution(
      makeInput(settledReading(), github.fetchImpl, { noReviewReason: REASON }),
    );

    expect(outcome).toMatchObject({ ok: true, value: { kind: 'merged' } });
    expect(github.lines).not.toContain('POST /issues/42/comments');
    expect(JSON.stringify(outcome)).not.toContain('merged with no review');
  });
});
