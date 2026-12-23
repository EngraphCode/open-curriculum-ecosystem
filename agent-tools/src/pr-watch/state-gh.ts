import { execFileSync } from 'node:child_process';

import {
  GH_EXEC_OPTIONS,
  parseGhJson,
  reviewThreadsArgs,
  type GhCommandExecutor,
  type PrTarget,
} from './gh.js';
import { contentReaderFor, gitPatchIdOf, type PatchIdOf } from './content-reader.js';
import {
  COMMENTS_QUERY,
  COMMITS_QUERY,
  harvestArgs,
  PENDING_REQUESTS_QUERY,
  REQUESTS_QUERY,
  REVIEWS_QUERY,
} from './harvests.js';
import { parseReviewThreadPages } from './review-threads.js';
import { readReviewConfigurationLeg } from './review-configuration-leg.js';
import { readReviewRunsLeg } from './review-runs.js';
import { parseDismissalsHarvest } from './dismissals.js';
import { parseCodeOwnerRequestsHarvest } from './code-owner-requests.js';
import { parseRequestsHarvest } from './round-requests.js';
import { composeReading } from './state-compose.js';
import { parseCommentsHarvest, parseCommitsHarvest } from './state-conversation.js';
import { parseReviewsHarvest } from './review-harvest.js';
import { parseStateView, PR_STATE_VIEW_JSON_FIELDS } from './state-fields.js';
import type { PrStateReading } from './state-types.js';

/**
 * The gh IO composition for `pr state`: one extended `pr view` call, the
 * review-threads GraphQL slurp (shared with `pr-watch`), four FULL paginated
 * harvests — `reviews` (the reviewer-leg source, never the `latestReviews`
 * pointer), `comments` and `commits` (the completion-comment sources), and
 * the request events (the rounds a review bound by content waits for) — and
 * the `gh agent-task` review-run legs, composed into one {@link PrStateReading}.
 *
 * The reviewers are read from the pull request (`expected-reviewers.ts`):
 * the bots a round is asked of and the authors of its reviews.
 *
 * The `gh agent-task` review-run leg (bounded run→PR mapping, typed
 * degradation) lives in `review-runs.ts`. The content leg (`content-reader.ts`)
 * reads the patch-ids a review of an earlier commit binds the head by, and
 * degrades to unproven, never failing the reading.
 */

export interface ReadPrStateOptions {
  readonly target: PrTarget;
  readonly execFileSync?: GhCommandExecutor;
  /** Hashes a diff to its patch-id; git's `patch-id` by default. */
  readonly patchIdOf?: PatchIdOf;
  /**
   * The merge tool's own account, whose comments are read as local reviews
   * (`local-reviews.ts`); null when the caller has no bot identity, and then
   * no local review is read.
   */
  readonly localReviewAccount: string | null;
}

/**
 * `mergeable: UNKNOWN`: GitHub has not computed mergeability yet, a documented transient
 * computed over seconds. A class of its own, so that a caller able to wait can tell it from a
 * reading that failed.
 */
export class MergeabilityNotComputedError extends Error {}

// An immediate retry is a no-op. Fail loud once rather than let a green
// reading settle over an uncomputed conflict state.
function readMergeabilityComputedView(input: {
  readonly run: GhCommandExecutor;
  readonly viewArgs: readonly string[];
  readonly prNumber: string;
}) {
  const view = parseStateView(
    parseGhJson(input.run('gh', input.viewArgs, GH_EXEC_OPTIONS), 'pr view'),
  );
  // The refusal binds OPEN PRs only: GitHub stops computing (and commonly
  // returns UNKNOWN for) merged/closed PRs, whose terminal verdicts must
  // remain reachable — including a PR that closes mid-compound-read.
  if (view.state === 'OPEN' && view.mergeable === 'UNKNOWN') {
    throw new MergeabilityNotComputedError(
      `PR #${input.prNumber}: mergeability not yet computed (mergeable=UNKNOWN) — re-run in a few seconds`,
    );
  }
  return view;
}

// One paginated harvest, its failure wrapped with operator-grade evidence: a
// nonexistent or inaccessible PR surfaces as a null pullRequest deep in the
// GraphQL payload.
function readHarvest<Parsed>(input: {
  readonly run: GhCommandExecutor;
  readonly prNumber: string;
  readonly repo: string | undefined;
  readonly query: string;
  readonly label: string;
  readonly parse: (raw: unknown) => Parsed;
}): Parsed {
  try {
    return input.parse(
      parseGhJson(
        input.run('gh', harvestArgs(input.query, input.prNumber, input.repo), GH_EXEC_OPTIONS),
        `api graphql ${input.label}`,
      ),
    );
  } catch (error) {
    throw new Error(
      `PR #${input.prNumber}: ${input.label} harvest failed — does the PR exist and is it accessible?`,
      { cause: error },
    );
  }
}

interface HarvestTarget {
  readonly run: GhCommandExecutor;
  readonly prNumber: string;
  readonly repo: string | undefined;
}

// The full review harvest, read after the view the reading composes from
// (`readPrStateReading`).
function readReviews(input: HarvestTarget) {
  return readHarvest({
    ...input,
    query: REVIEWS_QUERY,
    label: 'reviews',
    parse: parseReviewsHarvest,
  });
}

// The review threads, read after the reviews (`readPrStateReading`).
function readReviewThreads({ run, prNumber, repo }: HarvestTarget) {
  return parseReviewThreadPages(
    parseGhJson(
      run('gh', reviewThreadsArgs(prNumber, repo), GH_EXEC_OPTIONS),
      'api graphql reviewThreads',
    ),
  );
}

// The other full-history harvests the reading composes from.
function readHarvests(input: HarvestTarget) {
  return {
    comments: readHarvest({
      ...input,
      query: COMMENTS_QUERY,
      label: 'comments',
      parse: parseCommentsHarvest,
    }),
    commits: readHarvest({
      ...input,
      query: COMMITS_QUERY,
      label: 'commits',
      parse: parseCommitsHarvest,
    }),
    ...readHarvest({
      ...input,
      query: REQUESTS_QUERY,
      label: 'review requests',
      parse: (raw) => ({
        requests: parseRequestsHarvest(raw),
        dismissals: parseDismissalsHarvest(raw),
      }),
    }),
    codeOwnerRequests: readHarvest({
      ...input,
      query: PENDING_REQUESTS_QUERY,
      label: 'pending review requests',
      parse: parseCodeOwnerRequestsHarvest,
    }),
  };
}

/**
 * Fetch the `pr state` gh surfaces and compose the compound reading.
 *
 * @throws when the primary `pr view`, review-threads, or any of the reviews,
 *   comments, commits or review-request harvests fail (a verdict without them would be a
 *   guess); only the agent-task leg degrades typed.
 */
// The compound reading must bind ONE tip: a push landing between the view
// snapshot and the later legs lets an old-tip review match the stored SHA
// and read settled against a tip that owes fresh checks and a review. One
// moved tip retries the legs against the fresh snapshot; a second
// consecutive move fails loud rather than composing across tips.
const TIP_CONSISTENT_ATTEMPTS = 2;

export function readPrStateReading(options: ReadPrStateOptions): PrStateReading {
  const run = options.execFileSync ?? execFileSync;
  const patchIdOf = options.patchIdOf ?? gitPatchIdOf;
  const { number, repo } = options.target;
  const prNumber = String(number);

  const viewArgs = ['pr', 'view', prNumber, '--json', PR_STATE_VIEW_JSON_FIELDS.join(',')];
  if (repo !== undefined) {
    viewArgs.push('--repo', repo);
  }

  let view = readMergeabilityComputedView({ run, viewArgs, prNumber });
  for (let attempt = 0; attempt < TIP_CONSISTENT_ATTEMPTS; attempt += 1) {
    const harvests = readHarvests({ run, prNumber, repo });
    const reviewRuns = readReviewRunsLeg({ run, prNumber: number, prUrl: view.url });
    // The confirm read closes the race window; on a match it is also the
    // freshest same-tip snapshot, so the reading composes from it.
    const confirm = readMergeabilityComputedView({ run, viewArgs, prNumber });
    if (confirm.headRefOid === view.headRefOid) {
      // Read after the view whose check rollup the reading carries: a review
      // check seen completed there ends the round asked of its reviewer, so
      // a review posted before the check completed must be in the harvest
      // the legs read, or the round would read ended with nothing bound.
      const { reviews, viewer } = readReviews({ run, prNumber, repo });
      // Read after the reviews: a review can land between the two reads, and
      // a local review settles over a bot's comment only when no thread is
      // open (`local-review-verdict.ts`). In this order every review the
      // reading holds has its threads in the count.
      const reviewThreads = readReviewThreads({ run, prNumber, repo });
      return composeReading({
        view: confirm,
        ...harvests,
        reviewThreads,
        reviews,
        viewer,
        reviewRuns,
        // The base branch's configuration, from the view the reading composes from.
        reviewConfiguration: readReviewConfigurationLeg({ run, repo, view: confirm }),
        readContent: contentReaderFor({ run, repo, view: confirm, patchIdOf }),
        localReviewAccount: options.localReviewAccount,
      });
    }
    view = confirm;
  }
  throw new Error(
    `PR #${prNumber}: head moved during the compound read on consecutive attempts — the reading cannot bind one tip; re-run when the PR is quiet`,
  );
}
