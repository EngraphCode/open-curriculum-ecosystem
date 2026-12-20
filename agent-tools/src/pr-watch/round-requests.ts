import { z } from 'zod';

import { CODEX_CONNECTOR_LOGIN, normaliseLogin, reviewerLogin } from './logins.js';
import { unquoted } from './skip-markers.js';

/**
 * The rounds asked of each reviewer, for the hold on reviews that bind the
 * head (`content-binding.ts` `standingReviews`). GitHub's pending
 * `reviewRequests` lists a request of a user or a team, never of a bot, and
 * a Codex round is asked by a comment, so the rounds are read from the pull
 * request's history instead: every review-request event that names a bot or
 * a person (the Copilot request among them), less those a later removal of the
 * same reviewer ended, and every `@codex review` comment.
 * A review that binds the head stands for it unless a round was asked of
 * its reviewer after it landed.
 */

/** A round asked of a reviewer, and when. */
export interface RoundRequest {
  readonly reviewer: string;
  readonly at: string;
  /** True when the request names a person: any landed review of theirs answers it. */
  readonly person?: boolean;
}

/** A top-level comment as the comments harvest reads it: who, what, and when. */
interface TriggerComment {
  readonly author: string;
  readonly body: string;
  readonly createdAt: string;
}

// A request names a User, a Bot or a Mannequin by `login`, a Team by `slug`,
// and a deleted account by null. Any other shape fails the harvest: a request
// dropped at the boundary would let a review bound by content stand.
const requestedReviewerSchema = z
  .discriminatedUnion('__typename', [
    z.object({ __typename: z.literal('User'), login: z.string() }),
    z.object({ __typename: z.literal('Bot'), login: z.string() }),
    z.object({ __typename: z.literal('Mannequin'), login: z.string() }),
    z.object({ __typename: z.literal('Team'), slug: z.string() }),
  ])
  .nullable();

const requestNodeSchema = z.object({
  __typename: z.enum(['ReviewRequestedEvent', 'ReviewRequestRemovedEvent']),
  createdAt: z.iso.datetime(),
  requestedReviewer: requestedReviewerSchema,
});

// A dismissal names the review it dismissed (null when that review is gone)
// and the state it had before.
const dismissalNodeSchema = z.object({
  __typename: z.literal('ReviewDismissedEvent'),
  createdAt: z.iso.datetime(),
  previousReviewState: z.string(),
  review: z.object({ id: z.string() }).nullable(),
});

const timelineNodeSchema = z.discriminatedUnion('__typename', [
  requestNodeSchema,
  dismissalNodeSchema,
]);

// One page of the slurped `timelineItems` harvest; a slurped harvest is never
// empty (an empty connection is one page with no nodes).
const requestsPagesSchema = z
  .array(
    z.object({
      data: z.object({
        repository: z.object({
          pullRequest: z.object({
            timelineItems: z.object({ nodes: z.array(timelineNodeSchema) }),
          }),
        }),
      }),
    }),
  )
  .min(1);

type TimelineNode = z.infer<typeof requestNodeSchema>;

/**
 * The slurped timeline harvest's nodes in the connection's order: request
 * events, their removals, and dismissals.
 *
 * @throws a ZodError when the input is not the expected slurped page-array shape.
 */
export function parseTimelineNodes(raw: unknown): z.infer<typeof timelineNodeSchema>[] {
  return requestsPagesSchema
    .parse(raw)
    .flatMap((page) => page.data.repository.pullRequest.timelineItems.nodes);
}

function roundOf(node: TimelineNode): RoundRequest[] {
  // A round is asked of a bot or a person: each owes the review asked of it.
  // A team names no one, a mannequin is an imported placeholder that never
  // reviews, and null is a deleted account.
  const named = node.requestedReviewer;
  if (named?.__typename === 'Bot') {
    return [{ reviewer: reviewerLogin(named.login), at: node.createdAt }];
  }
  return named?.__typename === 'User'
    ? [{ reviewer: reviewerLogin(named.login), at: node.createdAt, person: true }]
    : [];
}

/**
 * Parse the slurped multi-page request-events harvest into the rounds asked
 * and not removed, in the connection's order. The connection is the pull
 * request's timeline, oldest first, so a removal ends the requests of its
 * reviewer that come before it, and a request made after it stands, even in
 * the same second: the order, not the timestamp, says which came first.
 *
 * @throws a ZodError when the input is not the expected slurped page-array
 *   shape: a request missed would let the door merge while its run composes.
 */
export function parseRequestsHarvest(raw: unknown): RoundRequest[] {
  const nodes = parseTimelineNodes(raw);
  let rounds: RoundRequest[] = [];
  for (const node of nodes) {
    if (node.__typename === 'ReviewDismissedEvent') {
      continue;
    }
    if (node.__typename === 'ReviewRequestedEvent') {
      rounds = [...rounds, ...roundOf(node)];
    } else if (node.__typename === 'ReviewRequestRemovedEvent') {
      const ended = new Set(roundOf(node).map((removal) => normaliseLogin(removal.reviewer)));
      rounds = rounds.filter((request) => !ended.has(normaliseLogin(request.reviewer)));
    }
  }
  return rounds;
}

const pendingPagesSchema = z
  .array(
    z.object({
      data: z.object({
        repository: z.object({
          pullRequest: z.object({
            reviewRequests: z.object({
              nodes: z.array(
                z.object({ asCodeOwner: z.boolean(), requestedReviewer: requestedReviewerSchema }),
              ),
            }),
          }),
        }),
      }),
    }),
  )
  .min(1);

/**
 * Parse the slurped multi-page pending-requests harvest into the reviewers
 * GitHub asked because the code-owners file names them: a person or a bot by
 * login, a team by slug. Such a request is not a round, and holds nothing
 * while it is pending; a request a seat makes is one.
 *
 * @throws a ZodError when the input is not the expected slurped page-array
 *   shape: a code-owner mark missed would read GitHub's request as a seat's.
 */
export function parseCodeOwnerRequestsHarvest(raw: unknown): string[] {
  return pendingPagesSchema
    .parse(raw)
    .flatMap((page) => page.data.repository.pullRequest.reviewRequests.nodes)
    .filter((node) => node.asCodeOwner)
    .flatMap((node) => {
      const named = node.requestedReviewer;
      if (named === null) {
        return [];
      }
      return [named.__typename === 'Team' ? named.slug : reviewerLogin(named.login)];
    });
}

// A mention outside quotation asks a round. A mention on a quoted line, in a
// fenced code block, or in a quoted or code span on one line reports what
// was said and asks nothing; the connector's own comments quote its trigger,
// so they are never read as one.
const CODEX_TRIGGER = /(?:^|\s)@codex\s+review\b/iu;
const FENCE = /^\s*(?:```|~~~)/u;
const QUOTED_LINE = /^\s*>/u;

/** The comment's text outside quoted lines and fenced code blocks, with quoted and code spans removed. */
function outsideQuotation(body: string): string {
  const kept: string[] = [];
  let fenced = false;
  for (const line of body.split('\n')) {
    if (FENCE.test(line)) {
      fenced = !fenced;
    } else if (!fenced && !QUOTED_LINE.test(line)) {
      kept.push(line);
    }
  }
  return unquoted(kept.join('\n'));
}

/**
 * The Codex rounds asked by comment: each `@codex review` comment not by the
 * connector itself.
 *
 * @param comments - the pull request's full comments harvest
 */
export function commentRequests(comments: readonly TriggerComment[]): RoundRequest[] {
  return comments
    .filter(
      (comment) =>
        normaliseLogin(comment.author) !== CODEX_CONNECTOR_LOGIN &&
        CODEX_TRIGGER.test(outsideQuotation(comment.body)),
    )
    .map((comment) => ({ reviewer: CODEX_CONNECTOR_LOGIN, at: comment.createdAt }));
}

/**
 * Whether a review by `reviewer` waits for a round asked of it: a pending
 * request GitHub lists, or a round asked after the review landed. A review
 * that landed in the same second as the round answers it
 * (`request-ends.ts`), so it stands. A review with no landing time waits for
 * any round asked of its reviewer.
 *
 * @param reviewer - the reviewer whose reviews are judged
 * @param pending - the logins GitHub lists a pending request of
 * @param requests - every round asked, of any reviewer
 */
export function roundAwaiter(
  reviewer: string,
  pending: readonly string[],
  requests: readonly RoundRequest[],
): (review: { readonly submittedAt: string }) => boolean {
  const own = normaliseLogin(reviewer);
  if (pending.some((login) => normaliseLogin(login) === own)) {
    return () => true;
  }
  const asked = requests
    .filter((request) => normaliseLogin(request.reviewer) === own)
    .map((request) => Date.parse(request.at));
  // A landing or an asking time that cannot be read holds the review for that round.
  return (review) => {
    const landed = Date.parse(review.submittedAt);
    return asked.some((at) => Number.isNaN(landed) || Number.isNaN(at) || landed < at);
  };
}
