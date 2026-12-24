import { sanitiseTerminalLine } from '../core/terminal-output.js';
import { resolveNamedCommit, type CommitRefusal } from './completion-reports.js';
import {
  commitNamedBy,
  opensAsLocalReview,
  reviewerNamedBy,
  verdictOf,
  type ReviewVerdict,
  type VerdictRefusal,
} from './local-review-format.js';
import { accountOf } from './logins.js';
import type { HarvestedComment } from './state-conversation.js';

/**
 * The local reviews a pull request carries: the comments the merge tool
 * posted for reviewers that ran off GitHub (`local-review-format.ts`), read
 * as review legs on the rules that bind a completion comment
 * (`completion-comments.ts`), held tighter where the tool writes the
 * comment itself.
 *
 * @remarks
 * A comment is a local review candidate when its first line is the fixed
 * head. It is read only when the tool's own account wrote it: a GitHub App
 * (the author's GraphQL type is `Bot`) whose login is the account the
 * reading was told. A candidate by anyone else is not read, so a comment
 * that copies the head under another account changes nothing. One by the
 * tool's account is read as a review bound to the one commit it names, or
 * refused by name, never read as silence:
 *
 * - it is unedited: the tool never edits one, so any edit is another hand
 *   on the report, and a program can check only that the report stands as
 *   it was posted;
 * - it is not minimised: a hidden report is not one a reader of the pull
 *   request sees, whatever commit it names;
 * - its head is exactly the fixed form, the reviewer a slug and the commit a
 *   full sha;
 * - its body names exactly one commit, the one its head states (the
 *   completion comment's own reading, so a report that quotes a second
 *   commit line is refused);
 * - its report ends with its one verdict line from the closed set, and
 *   holds nothing the grammar refuses (`local-review-format.ts`, `verdictOf`).
 *
 * A refusal carries the reviewer its head names, where the head is exactly
 * the fixed form, so that only that reviewer's later review answers it.
 *
 * A review whose commit is neither the head nor among the pull request's
 * listed commits is of a commit a rewritten history dropped: it is read as
 * dropped, and binds nothing; a change request among them still blocks. A
 * review of the head is never read as dropped, whatever the listing holds.
 * Whether a commit of the pull request binds the head, exactly or by
 * content, and what a change request blocks, are the verdict's questions
 * (`local-review-verdict.ts`). Pure.
 *
 * @packageDocumentation
 */

/** A local review, read: who reviewed, the verdict, and the commit it binds. */
export interface LocalReview {
  readonly id: string;
  readonly reviewer: string;
  readonly verdict: ReviewVerdict;
  /** The full sha the comment names. */
  readonly commitOid: string;
  readonly reportedAt: string;
}

/** Why a comment by the tool's account with the head is not read as a review. */
type LocalReviewRefusal =
  | 'edited after it was posted'
  | 'minimised (hidden) on the pull request'
  | 'does not carry the fixed head'
  | CommitRefusal
  | VerdictRefusal;

/** A refused local review: named and quoted, never silent. */
export interface RefusedLocalReview {
  readonly id: string;
  readonly reportedAt: string;
  readonly precondition: LocalReviewRefusal;
  /** The comment's reviewer line, bounded and stripped of terminal controls. */
  readonly quote: string;
  /**
   * The reviewer the comment's head names, where the head is exactly the
   * fixed form, else null. Only a later review by this reviewer answers the
   * refusal; one that names none is answered by any later review
   * (`local-review-verdict.ts`).
   */
  readonly reviewer: string | null;
}

/** What the reading holds of local reviews. */
export interface LocalReviewReading {
  /**
   * The account whose comments are read as local reviews, or null when the
   * reader was told none (`pr state`, which has no bot identity), in which
   * case nothing is read.
   */
  readonly account: string | null;
  readonly reviews: readonly LocalReview[];
  readonly refused: readonly RefusedLocalReview[];
  /** Reviews of a commit no longer in the pull request: bound to nothing, and still reviews. */
  readonly dropped: readonly LocalReview[];
}

/** A comment as the local-review reader needs it. */
type LocalReviewComment = Pick<
  HarvestedComment,
  'id' | 'author' | 'authorIsBot' | 'body' | 'createdAt' | 'lastEdit' | 'minimized'
>;

export interface ReadLocalReviewsInput {
  readonly comments: readonly LocalReviewComment[];
  /** Full SHAs of the pull request's commits. */
  readonly commits: readonly string[];
  /**
   * The pull request's head, from its view. The commit listing is read
   * apart from the view, so a push between the two reads can leave the
   * head out of it; the head is always a commit of the pull request.
   */
  readonly headRefOid: string;
  /** The tool's own account, or null when the reader knows none. */
  readonly account: string | null;
}

/** No local review read: the reading of a reader told no account. */
export const NO_LOCAL_REVIEWS: LocalReviewReading = {
  account: null,
  reviews: [],
  refused: [],
  dropped: [],
};

const QUOTE_LENGTH = 120;

function byAccount(comment: LocalReviewComment, account: string): boolean {
  return comment.authorIsBot && accountOf(comment.author) === accountOf(account);
}

/** The reviewer and commit the head names, when the head is exactly the fixed form. */
function headOf(lines: readonly string[]): { reviewer: string; commit: string } | undefined {
  const [, blank, reviewerText, commitText, gap] = lines;
  const reviewer = reviewerNamedBy(reviewerText);
  const commit = commitNamedBy(commitText);
  const framed = blank === '' && gap === '';
  return framed && reviewer !== undefined && commit !== undefined
    ? { reviewer, commit }
    : undefined;
}

/** A review as read, and whether its commit is still one of the pull request's. */
interface ReadReview {
  readonly review: LocalReview;
  readonly inPullRequest: boolean;
}

/** One candidate by the tool's account: a review, or the precondition it fails. */
function readOne(
  comment: LocalReviewComment,
  commits: readonly string[],
): ReadReview | LocalReviewRefusal {
  if (comment.lastEdit !== null) {
    return 'edited after it was posted';
  }
  if (comment.minimized) {
    return 'minimised (hidden) on the pull request';
  }
  const lines = comment.body.split('\n');
  const head = headOf(lines);
  if (head === undefined) {
    return 'does not carry the fixed head';
  }
  const inPullRequest = commits.includes(head.commit);
  const resolved = resolveNamedCommit(
    comment.body,
    inPullRequest ? commits : [...commits, head.commit],
  );
  if ('refused' in resolved) {
    return resolved.refused;
  }
  const verdict = verdictOf(lines.slice(5).join('\n'));
  if ('refused' in verdict) {
    return verdict.refused;
  }
  const review = {
    id: comment.id,
    reviewer: head.reviewer,
    verdict: verdict.verdict,
    commitOid: resolved.commitId,
    reportedAt: comment.createdAt,
  };
  return { review, inPullRequest };
}

function refusedOf(
  comment: LocalReviewComment,
  precondition: LocalReviewRefusal,
): RefusedLocalReview {
  const lines = comment.body.split('\n');
  return {
    id: comment.id,
    reportedAt: comment.lastEdit?.at ?? comment.createdAt,
    precondition,
    quote: sanitiseTerminalLine(lines[2] ?? '').slice(0, QUOTE_LENGTH),
    reviewer: headOf(lines)?.reviewer ?? null,
  };
}

/**
 * Read the local reviews among a pull request's comments.
 *
 * @param input - The comments, the pull request's commits and head, and
 *   the tool's own account (null reads nothing).
 */
export function readLocalReviews(input: ReadLocalReviewsInput): LocalReviewReading {
  const { account } = input;
  if (account === null) {
    return NO_LOCAL_REVIEWS;
  }
  const { commits, headRefOid } = input;
  const ofPullRequest = commits.includes(headRefOid) ? commits : [...commits, headRefOid];
  const reviews: LocalReview[] = [];
  const refused: RefusedLocalReview[] = [];
  const dropped: LocalReview[] = [];
  for (const comment of input.comments) {
    if (!opensAsLocalReview(comment.body) || !byAccount(comment, account)) {
      continue;
    }
    const read = readOne(comment, ofPullRequest);
    if (typeof read === 'string') {
      refused.push(refusedOf(comment, read));
    } else {
      (read.inPullRequest ? reviews : dropped).push(read.review);
    }
  }
  return { account, reviews, refused, dropped };
}
