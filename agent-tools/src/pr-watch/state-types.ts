import type { ReviewConfiguration } from './review-configuration.js';
import type { CompletionCommentReading } from './completion-comments.js';
import type { LocalReviewReading } from './local-reviews.js';
import type { BindingHead } from './content-binding.js';
import type { CheckBucket, ChecksSummary } from './index.js';
import type { ReviewThreadsSummary } from './review-threads.js';
import type { HarvestedReview } from './review-harvest.js';
import type { RoundRequest } from './round-requests.js';

/**
 * Shared types and the closed verdict set for `agent-tools pr state` — the
 * dependency root both the verdict core (`states.ts`) and the settlement half
 * (`settlement.ts`) import, keeping the module graph acyclic.
 */

/** One status check carrying its verdict BY NAME. */
export interface NamedCheck {
  readonly name: string;
  readonly bucket: CheckBucket;
  /**
   * When the check run completed: null while it is queued or running, for a
   * status context, which carries no completion time, and for a time that is
   * the zero time or cannot be parsed. A reviewer's own review check
   * completing after a round asked of it ends that round
   * (`request-ends.ts`); the check is live while its bucket is `pending`.
   */
  readonly completedAt: string | null;
}

/** One `gh agent-task` review run scoped to the PR; `completedAt` null = in flight. */
export interface ReviewRun {
  readonly id: string;
  readonly name: string;
  readonly createdAt: string;
  readonly completedAt: string | null;
}

/**
 * The review-run liveness leg. `unavailable` is a TYPED degradation (e.g. the
 * host lacks `gh agent-task`) — surfaced in evidence, never a silent pass.
 */
export type ReviewRunsLeg =
  | {
      readonly kind: 'read';
      readonly runs: readonly ReviewRun[];
      /**
       * True when a run may have gone unobserved: the vendor list filled its
       * window (older runs unobserved), or a LIVE run's view could not be
       * read. That no review is running cannot then be concluded; run
       * PRESENCE (mapped live runs) remains evidence.
       */
      readonly truncated?: boolean;
      /**
       * Human-readable gap note for evidence lines: the list truncation, the
       * unreadable run views (with the first cause), or both.
       */
      readonly note?: string;
    }
  | { readonly kind: 'unavailable'; readonly reason: string };

/** The compound reading the verdict resolves — one struct, every leg present. */
export interface PrStateReading extends BindingHead {
  readonly number: number;
  /** The PR's html URL — the repository-scoped identity runs are matched against. */
  readonly url: string;
  /**
   * The author login as `gh pr view` spells it (`app/<slug>` for an App): the
   * merge door proves the required contexts of the merge bot's own pull
   * request (`merge-bot/merge-door-checks.ts`).
   */
  readonly author: string;
  /** `OPEN` | `CLOSED` | `MERGED`. */
  readonly state: string;
  /** Draft PRs cannot merge via the sanctioned landing path — typed refusal. */
  readonly isDraft: boolean;
  /** `MERGEABLE` | `CONFLICTING` | `UNKNOWN`. */
  readonly mergeable: string;
  /** `CLEAN` | `BLOCKED` | `BEHIND` | `DIRTY` | `UNSTABLE` | … */
  readonly mergeStateStatus: string;
  readonly headRefOid: string;
  /** The branch the pull request merges into: the base each commit's content is read against. */
  readonly baseRefName: string;
  readonly checks: ChecksSummary;
  readonly namedChecks: readonly NamedCheck[];
  /** Max completedAt across green checks; null while checks are not yet green. */
  readonly checksGreenAt: string | null;
  readonly reviewThreads: ReviewThreadsSummary;
  readonly autoMergeArmed: boolean;
  /** Bot and person logins with an outstanding review request. */
  readonly reviewRequests: readonly string[];
  /**
   * The teams with an outstanding review request, by slug. A team names no
   * one, so it is no reviewer leg; its request still holds the round.
   */
  readonly teamRequests: readonly string[];
  /**
   * Every round asked of a reviewer, and when: the review-request events
   * and the `@codex review` comments
   * (`round-requests.ts`). A review bound by content waits for a round asked
   * after it.
   */
  readonly roundRequests: readonly RoundRequest[];
  /** The requests set aside as GitHub's code-owner requests (`code-owner-requests.ts`). */
  readonly setAsideRequests: readonly RoundRequest[];
  /**
   * The reviewers the pull request shows (`expected-reviewers.ts`): the bots
   * and people a round is asked of and the authors of its real reviews.
   * Empty when nobody has reviewed and nobody is asked to review.
   */
  readonly expectedReviewers: readonly string[];
  /** The FULL paginated review harvest — never the latestReviews pointer. */
  readonly reviews: readonly HarvestedReview[];
  /**
   * The login the reading runs as: the shared credential seats post under,
   * whose reviews count as that person's word only by verdict
   * (`person-word.ts`).
   */
  readonly viewer: string;
  /**
   * The second transport of a reviewer's reported result: an expected
   * reviewer's completion comments, each read as a review bound to the one
   * commit it names (a failed run's as an error review) or refused by name,
   * and the vendor's notices about its own service, which the evidence
   * prints (`completion-comments.ts`). The legs read both transports, and
   * a notice ends a round asked of its author before it; a refusal is
   * quoted in the verdict when that reviewer's leg is OWED or unanswered.
   */
  readonly completionComments: CompletionCommentReading;
  /**
   * The local reviews the merge tool posted for reviewers that ran off
   * GitHub, read only from the tool's own account (`local-reviews.ts`):
   * each a review bound to the one commit it names, or refused by name.
   * The reading of a reader told no account holds none.
   */
  readonly localReviews: LocalReviewReading;
  readonly reviewRuns: ReviewRunsLeg;
  /**
   * The base branch's automatic-review configuration (the `copilot_code_review`
   * rule, read from the rules API with the reading): what the rulesets say
   * the vendor reviews on its own. It is printed as evidence with each
   * verdict and decides no leg; the legs are computed from the pull
   * request's history. `unread` is named with its reason.
   */
  readonly reviewConfiguration: ReviewConfiguration;
}

/** The closed verdict set. Adding a state is a reviewed contract change. */
export const PR_VERDICT_STATES = [
  'SETTLE-READY',
  'DRAFT',
  'WAITING-REVIEW-RUN-LIVE',
  'WAITING-REVIEW-REQUESTED',
  'SILENT-WAIT-NO-REVIEWER',
  'CHECKS-RUNNING',
  'CHECKS-RED',
  'THREADS-OPEN',
  'CHANGES-REQUESTED',
  'BEHIND-BASE',
  'ARMED-BEHIND-RED',
  'QUOTA-SKIPPED',
  'SETTLED-NO-REVIEW',
  'CHANGES-REQUESTED',
  'UNCLASSIFIED-EVIDENCE',
  'MERGED',
  'CLOSED',
  'CONFLICT-DIRTY',
] as const;

type PrVerdictState = (typeof PR_VERDICT_STATES)[number];

/** The verdict: one closed state plus the evidence lines that ground it. */
export interface PrVerdict {
  readonly state: PrVerdictState;
  readonly evidence: readonly string[];
}
