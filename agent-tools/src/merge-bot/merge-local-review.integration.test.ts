import { describe, expect, it } from 'vitest';

import type { LocalReview } from '../pr-watch/local-reviews.js';
import type { PrStateReading } from '../pr-watch/state-types.js';
import { runMergeExecution } from './merge.js';
import { requestLines, scriptedGithub, writes } from './test-helpers/github-fetch-double.js';
import { makeInput } from './test-helpers/merge-execution-input.js';
import { SETTLED_HEAD_OID, settledReading } from './test-helpers/pr-state-reading.js';
import { SIGN_OFF_URL, signOffAnswer } from './test-helpers/sign-off-answer.js';

/**
 * The merge door over a pull request whose review is a local one, over
 * injected ports (no process, no network). What is proven: a local review
 * bound to the head merges the pull request as reviewed at once, with
 * nothing posted, whether or not a reason for no review is
 * given; a reason never stands in where a local review exists; and a bound
 * local review that requests changes refuses the merge.
 */

const REPO = 'https://api.github.com/repos/acme/widgets';
const MERGE = `PUT ${REPO}/pulls/42/merge`;

/** The base branch's rules, requiring the one context the reading reports green. */
const RULES = [
  {
    type: 'required_status_checks',
    parameters: { required_status_checks: [{ context: 'lint' }] },
  },
];

/** GitHub for a merge: the repository allows merge commits, and the merge succeeds. */
function github() {
  return scriptedGithub((request) => {
    if (request.url === SIGN_OFF_URL) {
      return { status: 200, body: signOffAnswer() };
    }
    if (request.url === `${REPO}/pulls/42/merge`) {
      return { status: 200, body: { merged: true, sha: 'mergesha1' } };
    }
    if (request.method === 'GET' && request.url === REPO) {
      return { status: 200, body: { allow_merge_commit: true } };
    }
    if (request.url === `${REPO}/pulls/42`) {
      return { status: 200, body: { base: { ref: 'main' } } };
    }
    if (request.url.startsWith(`${REPO}/rules/branches/main`)) {
      return { status: 200, body: /[&?]page=1\b/u.test(request.url) ? RULES : [] };
    }
    return undefined;
  });
}

function localReview(overrides: Partial<LocalReview> = {}): LocalReview {
  return {
    id: 'IC_local',
    reviewer: 'code-expert',
    verdict: 'APPROVED',
    commitOid: SETTLED_HEAD_OID,
    reportedAt: '2026-08-06T08:59:00Z',
    ...overrides,
  };
}

/**
 * Green two minutes before the injected clock (09:00Z); no reviewer on
 * GitHub; the local reviews given.
 */
function reviewedLocally(
  reviews: readonly LocalReview[],
  author = 'a-person',
  dropped: readonly LocalReview[] = [],
) {
  return settledReading({
    author,
    expectedReviewers: [],
    reviews: [],
    checksGreenAt: '2026-08-06T08:58:00Z',
    reviewConfiguration: { kind: 'absent' },
    localReviews: { account: 'acme-bot', reviews, refused: [], dropped },
  });
}

describe('runMergeExecution, a merge on a local review', () => {
  it.each([
    ['no reason given', undefined],
    ['a reason for no review given', 'Records only.'],
  ])(
    'merges on a local review bound to the head at once, posting nothing, with %s',
    async (_case, noReviewReason) => {
      const port = github();

      const outcome = await runMergeExecution(
        makeInput(reviewedLocally([localReview()]), port.fetchImpl, { noReviewReason }),
      );

      expect(outcome).toMatchObject({ ok: true, value: { kind: 'merged', sha: 'mergesha1' } });
      expect(requestLines(writes(port.requests))).toStrictEqual([MERGE]);
      expect(JSON.stringify(outcome)).not.toContain('merged with no review');
      expect(JSON.stringify(outcome)).toContain('local review leg bound to the head');
    },
  );

  it('merges the bot’s own pull request on a local review once its required context is green by name', async () => {
    const port = github();

    const outcome = await runMergeExecution(
      makeInput(reviewedLocally([localReview()], 'app/acme-bot'), port.fetchImpl),
    );

    expect(outcome).toMatchObject({ ok: true, value: { kind: 'merged', sha: 'mergesha1' } });
    expect(requestLines(port.requests)).toContain(`GET ${REPO}/pulls/42`);
    expect(requestLines(writes(port.requests))).toStrictEqual([MERGE]);
  });

  it('refuses a reason where a push has unbound the local review, posting and merging nothing', async () => {
    const port = github();

    const outcome = await runMergeExecution(
      makeInput(reviewedLocally([localReview({ commitOid: 'f'.repeat(40) })]), port.fetchImpl, {
        noReviewReason: 'Records only.',
      }),
    );

    expect(outcome).toMatchObject({
      ok: true,
      value: { kind: 'refused', verdictState: 'SILENT-WAIT-NO-REVIEWER' },
    });
    expect(JSON.stringify(outcome)).toContain('the pull request carries a local review (IC_local)');
    expect(writes(port.requests)).toStrictEqual([]);
  });

  it('refuses a reason where the local review names a commit a rewritten history dropped', async () => {
    const port = github();
    const dropped = localReview({ id: 'IC_dropped', commitOid: 'e'.repeat(40) });

    const outcome = await runMergeExecution(
      makeInput(reviewedLocally([], 'a-person', [dropped]), port.fetchImpl, {
        noReviewReason: 'Records only.',
      }),
    );

    expect(outcome).toMatchObject({
      ok: true,
      value: { kind: 'refused', verdictState: 'SILENT-WAIT-NO-REVIEWER' },
    });
    expect(JSON.stringify(outcome)).toContain(
      'the pull request carries a local review (IC_dropped)',
    );
    expect(writes(port.requests)).toStrictEqual([]);
  });

  it('merges on a local review at once where an automatic reviewer is configured: nothing shows a review under way', async () => {
    const port = github();
    const configured: PrStateReading['reviewConfiguration'] = {
      kind: 'configured',
      reviewOnPush: true,
      reviewDraft: false,
    };
    const reading = { ...reviewedLocally([localReview()]), reviewConfiguration: configured };

    const outcome = await runMergeExecution(makeInput(reading, port.fetchImpl));

    expect(outcome).toMatchObject({ ok: true, value: { kind: 'merged', sha: 'mergesha1' } });
    expect(requestLines(writes(port.requests))).toStrictEqual([MERGE]);
  });

  it('refuses a pull request whose bound local review requests changes', async () => {
    const port = github();

    const outcome = await runMergeExecution(
      makeInput(reviewedLocally([localReview({ verdict: 'CHANGES REQUESTED' })]), port.fetchImpl),
    );

    expect(outcome).toMatchObject({
      ok: true,
      value: { kind: 'refused', verdictState: 'CHANGES-REQUESTED' },
    });
    expect(writes(port.requests)).toStrictEqual([]);
  });

  it('refuses, naming what ends the block, where the head has no later review by the reviewer that requested changes', async () => {
    const port = github();
    const request = localReview({ verdict: 'CHANGES REQUESTED', commitOid: 'f'.repeat(40) });

    const outcome = await runMergeExecution(
      makeInput(reviewedLocally([request]), port.fetchImpl, { noReviewReason: 'Records only.' }),
    );

    expect(outcome).toMatchObject({
      ok: true,
      value: { kind: 'refused', verdictState: 'CHANGES-REQUESTED' },
    });
    expect(JSON.stringify(outcome)).toContain(
      `it blocks until a local review by code-expert of the present head (${SETTLED_HEAD_OID.slice(0, 12)}) is posted after it`,
    );
    expect(writes(port.requests)).toStrictEqual([]);
  });
});
