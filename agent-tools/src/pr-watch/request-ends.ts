import type { CheckBucket } from './index.js';
import { normaliseLogin, REVIEW_CHECK_BY_REVIEWER } from './logins.js';
import type { RoundRequest } from './round-requests.js';

/**
 * Whether a review requested of a reviewer is unfinished, read from what the
 * pull request shows. A request is a pending request GitHub lists (cleared
 * when the review lands), or a round asked in the pull request's history
 * (`round-requests.ts`). A round ends when the reviewer answers at or after
 * it (for a bot, a review or completion comment with a body, an error review
 * or skip marker among them; for a person, their word or a review of theirs
 * later dismissed, `leg-answers.ts`), when the reviewer's vendor posts a notice about its own
 * service at or after it, or when the reviewer's review check on the tip
 * completes after it. A person's request has no check and ends only with
 * their review. A time that cannot be parsed ends nothing. Pure.
 *
 * @packageDocumentation
 */

/** One check on the tip, by name: its bucket, and when it completed (null when no instant is read). */
export interface TipCheck {
  readonly name: string;
  readonly bucket: CheckBucket;
  readonly completedAt: string | null;
}

/** A vendor's notice about its own service: who posted it, and when. */
export interface NoticeTime {
  readonly author: string;
  readonly reportedAt: string;
}

export interface RequestEndsInput {
  readonly reviewer: string;
  /** The logins GitHub lists a pending review request of. */
  readonly reviewRequests: readonly string[];
  /** Every round asked of any reviewer, from the pull request's history. */
  readonly roundRequests: readonly RoundRequest[];
  /** The reviewer's landed reviews and completion comments that answer a request (`reviewer-legs.ts`). */
  readonly answers: readonly { readonly submittedAt: string }[];
  readonly namedChecks: readonly TipCheck[];
  readonly notices: readonly NoticeTime[];
}

/** A request still unfinished: GitHub's pending request, or a round asked at a time. */
export type UnfinishedRequest =
  { readonly kind: 'pending' } | { readonly kind: 'round'; readonly at: string };

/** The unfinished request as an evidence clause, naming the reviewer. */
export function requestNote(reviewer: string, unfinished: UnfinishedRequest): string {
  return unfinished.kind === 'pending'
    ? `a review requested of ${reviewer} is pending`
    : `a review requested of ${reviewer} at ${unfinished.at} is unfinished`;
}

/** The reviewer's review check on the tip, if the reviewer runs one and it has reported. */
export function reviewCheckOf(
  reviewer: string,
  namedChecks: readonly TipCheck[],
): TipCheck | undefined {
  const name = REVIEW_CHECK_BY_REVIEWER.get(normaliseLogin(reviewer));
  return name === undefined ? undefined : namedChecks.find((check) => check.name === name);
}

function instant(iso: string): number {
  return Date.parse(iso);
}

// A posting at or after the round, in its second included, answers it; a
// check run must complete after it, so one completing in the request's second
// ends nothing.
function roundEnded(input: RequestEndsInput, at: string): boolean {
  const asked = instant(at);
  if (Number.isNaN(asked)) {
    return false;
  }
  const postedSince = (iso: string): boolean => instant(iso) >= asked;
  const own = normaliseLogin(input.reviewer);
  const completedAt = reviewCheckOf(input.reviewer, input.namedChecks)?.completedAt ?? null;
  return (
    input.answers.some((answer) => postedSince(answer.submittedAt)) ||
    input.notices.some(
      (notice) => normaliseLogin(notice.author) === own && postedSince(notice.reportedAt),
    ) ||
    (completedAt !== null && instant(completedAt) > asked)
  );
}

/**
 * The first review requested of the reviewer that the pull request does not
 * show ended, or undefined when none is unfinished.
 */
export function unfinishedRequest(input: RequestEndsInput): UnfinishedRequest | undefined {
  const own = normaliseLogin(input.reviewer);
  if (input.reviewRequests.some((login) => normaliseLogin(login) === own)) {
    return { kind: 'pending' };
  }
  const open = input.roundRequests.find(
    (request) => normaliseLogin(request.reviewer) === own && !roundEnded(input, request.at),
  );
  return open === undefined ? undefined : { kind: 'round', at: open.at };
}

/** Whether any round has been asked of the reviewer in the pull request's history. */
export function wasAsked(reviewer: string, roundRequests: readonly RoundRequest[]): boolean {
  const own = normaliseLogin(reviewer);
  return roundRequests.some((request) => normaliseLogin(request.reviewer) === own);
}
