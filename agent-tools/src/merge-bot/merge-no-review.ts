import { ok, type Result } from '@oaknational/result';

import { REQUEST_A_REVIEW, reviewsByOthers } from '../pr-watch/expected-reviewers.js';
import { REVIEW_CHECK_BY_REVIEWER } from '../pr-watch/logins.js';
import { printable } from '../pr-watch/printable.js';
import { hasLiveReviewRun, liveRunReviewers, runsReadInFull } from '../pr-watch/run-evidence.js';
import type { PrStateReading, PrVerdict } from '../pr-watch/state-types.js';
import type { MergeDecision } from './merge-decision.js';
import type { GithubApiFetch } from './mint-installation-token.js';
import { postIssueComment } from './pull-request-github.js';
import type { BotIdentity } from './resolve-identity.js';

/**
 * The record a merge with no review leaves on the pull request.
 *
 * A review is owed where a change's complexity justifies one. When the
 * caller judges that it does not, `merge-bot merge` takes the reason from a
 * file and posts it here, as the bot, BEFORE the merge call: the pull
 * request then says in its own conversation that nobody reviewed it and
 * why. A reason that cannot be posted stops the merge, so no pull request
 * is merged unreviewed without the record.
 *
 * The comment states what is true whether or not the merge call that
 * follows succeeds: that the pull request has not been reviewed, and the
 * reason.
 */

/** The flag that names the reason file. */
const REASON_FILE_FLAG = '--no-review-reason-file';

/** The reason as read, or what stops the run before a token is minted. */
export type NoReviewReasonRead =
  | { readonly kind: 'read'; readonly reason: string | undefined }
  | { readonly kind: 'stop'; readonly exit: 1 | 3; readonly message: string };

/**
 * Read the reason file, when the caller named one. An unreadable file is an
 * operational failure (exit 1). A reason that cannot be posted as it stands
 * is a refusal (exit 3): an empty one, because the reason is the record,
 * and one that names an account (`reasonFault`).
 *
 * @param path - The file the caller named, or undefined when it named none.
 * @param read - The file reader.
 */
export async function readNoReviewReason(
  path: string | undefined,
  read: (path: string) => Promise<string>,
): Promise<NoReviewReasonRead> {
  if (path === undefined) {
    return { kind: 'read', reason: undefined };
  }
  let text: string;
  try {
    text = await read(path);
  } catch (error) {
    const cause = error instanceof Error ? error.message : String(error);
    return {
      kind: 'stop',
      exit: 1,
      message: `cannot read ${printable(path)}: ${printable(cause)}`,
    };
  }
  const fault = reasonFault(text);
  return fault === undefined
    ? { kind: 'read', reason: text }
    : {
        kind: 'stop',
        exit: 3,
        message: `${REASON_FILE_FLAG} ${printable(path)} ${fault}`,
      };
}

/**
 * What is wrong with a reason's text, or undefined when it can be posted.
 * The text goes on the pull request verbatim, where an `@name` is live: it
 * notifies a person, and a review bot's trigger phrase asks that bot for a
 * round AFTER the command judged the pull request unreviewed. So a reason
 * names no account.
 */
function reasonFault(text: string): string | undefined {
  if (text.trim() === '') {
    return 'is empty; the reason is posted on the pull request, so it must say something';
  }
  return text.includes('@')
    ? 'contains an @: the reason is posted verbatim, where an @name notifies a person or asks a review bot for a round; name no account'
    : undefined;
}

/**
 * What stands in the way of merging this pull request with no review, in
 * words for the refusal; undefined when the pull request shows no review and
 * none requested or under way. Six things stand in the way:
 *
 * - a reviewer in the expected set: a review exists, or one is requested of
 *   a bot or a person and unfinished;
 * - a local review by the merge tool's account (`local-reviews.ts`), bound
 *   to the head or not, of a commit a rewritten history dropped, or refused:
 *   the pull request has been reviewed off GitHub, so it is never recorded
 *   as unreviewed;
 * - a review requested of a team and pending, which names no reviewer;
 * - a review-run listing not read in full, which cannot show that no review
 *   is running;
 * - a review under way: a review run live, a reviewer's review check queued
 *   or running on the tip, or a summary comment whose Code Review row reads
 *   running;
 * - a review by another account that the set leaves out (`reviewsByOthers`):
 *   an approval or a change request with an empty body, a comment on a
 *   line, a review by a deleted account.
 *
 * What the pull request does not show does not hold the merge: another
 * account's draft (GitHub shows a draft to its author alone) and a comment
 * in the conversation that says a review is under way. The reading is what
 * the pull request showed when it was read. A review or a request can still
 * arrive between the reading and the merge call, as on every merge by the
 * command: the merge call is pinned to the commit, not to the reviews, and
 * no second reading makes GitHub's separate calls one. The record says "not
 * reviewed" and never "nobody was asked".
 *
 * @param reading - The pull request as read.
 */
export function noReviewObstacle(reading: PrStateReading): string | undefined {
  const { expectedReviewers, teamRequests } = reading;
  if (expectedReviewers.length > 0) {
    return `a reviewer exists (${printable(expectedReviewers.join(', '))})`;
  }
  const local = localReviewObstacle(reading);
  if (local !== undefined) {
    return local;
  }
  if (teamRequests.length > 0) {
    return `a review is requested of the team ${printable(teamRequests.join(', '))}`;
  }
  if (!runsReadInFull(reading)) {
    return `the review runs were not read in full, so a review in progress cannot be ruled out; ${REQUEST_A_REVIEW}`;
  }
  const underWay = reviewsUnderWay(reading);
  if (underWay.length > 0) {
    return `a review is under way (${printable(underWay.join(', '))})`;
  }
  const others = new Set(reviewsByOthers(reading.author, reading.reviews).map((r) => r.author));
  if (others.size > 0) {
    return `the pull request carries a review by another account (${printable([...others].join(', '))}); ${REQUEST_A_REVIEW}`;
  }
  return undefined;
}

/** A local review on the pull request, in words for the refusal. */
function localReviewObstacle(reading: PrStateReading): string | undefined {
  const { reviews, refused, dropped } = reading.localReviews;
  const ids = [...reviews, ...refused, ...dropped].map((r) => r.id);
  return ids.length === 0
    ? undefined
    : `the pull request carries a local review (${printable(ids.join(', '))}); post one for the head with merge-bot pull-request local-review; a change request is ended only by its own reviewer's`;
}

/** The review checks by name: a reviewer's run reports on the tip under these. */
const REVIEW_CHECKS: ReadonlySet<string> = new Set(REVIEW_CHECK_BY_REVIEWER.values());

/**
 * What the pull request shows of a review under way, each named once: a
 * review run live, a review check queued or running on the tip, a reviewer
 * whose run is seen live (`liveRunReviewers`).
 */
function reviewsUnderWay(reading: PrStateReading): readonly string[] {
  const runs = hasLiveReviewRun(reading) ? ['a review run is live'] : [];
  const checks = reading.namedChecks
    .filter((check) => REVIEW_CHECKS.has(check.name) && check.bucket === 'pending')
    .map((check) => check.name);
  return [...new Set([...runs, ...checks, ...liveRunReviewers(reading)])];
}

/** The comment's text for a reason. */
function noReviewComment(reason: string): string {
  return [
    '**This pull request has not been reviewed (agent comment).** The agent judged the change simple enough to merge on green checks alone. Its reason:',
    '',
    reason.trim(),
    '',
  ].join('\n');
}

/**
 * The grounds a merge goes ahead on. A reviewed pull request merges on the
 * verdict's own evidence. A merge with no review first posts its reason on
 * the pull request, and that record leads the grounds; when the post fails
 * there are no grounds and the caller does not merge.
 *
 * @param context - The decision to merge, the verdict it was made on, and
 *   what the post needs: GitHub, the token, the repository and the number.
 */
export async function mergeGrounds(context: {
  readonly decision: Extract<MergeDecision, { kind: 'merge' }>;
  readonly verdict: PrVerdict;
  readonly fetchImpl: GithubApiFetch;
  readonly token: string;
  readonly identity: BotIdentity;
  readonly prNumber: number;
}): Promise<Result<readonly string[], Error>> {
  const { decision, verdict, ...post } = context;
  if (!decision.withoutReview) {
    return ok(verdict.evidence);
  }
  const recorded = await recordNoReview({ ...post, reason: decision.reason });
  return recorded.ok ? ok([recorded.value, ...verdict.evidence]) : recorded;
}

/**
 * Post the reason on the pull request; the evidence line the merged outcome
 * carries.
 *
 * @param context - GitHub, the token minted for this merge, the repository,
 *   the pull request's number and the reason as the caller wrote it.
 */
async function recordNoReview(context: {
  readonly fetchImpl: GithubApiFetch;
  readonly token: string;
  readonly identity: BotIdentity;
  readonly prNumber: number;
  readonly reason: string;
}): Promise<Result<string, Error>> {
  const posted = await postIssueComment(
    context.fetchImpl,
    context.token,
    context.identity,
    context.prNumber,
    noReviewComment(context.reason),
  );
  return posted.ok
    ? ok(
        `merged with no review, on the caller's stated reason (comment ${String(posted.value.id)})`,
      )
    : posted;
}
