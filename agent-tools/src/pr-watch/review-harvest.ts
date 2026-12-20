import { z } from 'zod';

import { reviewerLogin } from './logins.js';

/**
 * The review harvest of `pr state`: each review with its author's account
 * type and association, whether it opens a thread, and the login the
 * reading runs as.
 *
 * @packageDocumentation
 */

/**
 * Whose word a review is, by its author's account type: a `User` is a
 * person, a `Bot` a bot, and any other (a deleted account, an organisation, a
 * mannequin) neither.
 */
export type ReviewAuthorKind = 'person' | 'bot' | 'other';

/**
 * One review from the full paginated harvest (`reviews` connection), or a
 * completion comment read as a review (`completion-comments.ts`). The fields
 * marked optional are the review harvest's: a completion comment does not
 * carry them.
 */
export interface HarvestedReview {
  /** The review's node id, which a dismissal names. */
  readonly id?: string;
  readonly author: string;
  /** The author's account type. */
  readonly authorKind?: ReviewAuthorKind;
  /** The author's association with the repository (`OWNER`, `MEMBER`, `COLLABORATOR`, …). */
  readonly association?: string;
  /** Whether one of its line comments opens a thread, replying to none. */
  readonly opensThread?: boolean;
  /** For a `DISMISSED` review, its state before the dismissal, when the timeline shows it. */
  readonly dismissedFrom?: string;
  /** `APPROVED` | `CHANGES_REQUESTED` | `COMMENTED` | `DISMISSED` | … */
  readonly state: string;
  readonly body: string;
  /** Empty when gh omits the reviewed commit. */
  readonly commitOid: string;
  readonly submittedAt: string;
}

// A review's author: its account type and login, or null for a deleted account.
const reviewAuthor = z.object({ __typename: z.string(), login: z.string() }).nullable();

/** Whose word a review is, by its author's account type (`reviewer-legs.ts`). */
function authorKindOf(author: z.infer<typeof reviewAuthor>): ReviewAuthorKind {
  if (author?.__typename === 'User') {
    return 'person';
  }
  return author?.__typename === 'Bot' ? 'bot' : 'other';
}

// One page of the paginated `reviews` connection as `gh api graphql --paginate
// --slurp` returns it. The FULL harvest is the reviewer-leg source (SKILL item
// 3); a bounded `reviews(last:N)` read is the recorded wrong shape. Each page
// carries the login the reading runs as.
const reviewsPageSchema = z.object({
  data: z.object({
    viewer: z.object({ login: z.string() }),
    repository: z.object({
      pullRequest: z.object({
        reviews: z.object({
          nodes: z.array(
            z.object({
              id: z.string(),
              author: reviewAuthor,
              authorAssociation: z.string(),
              state: z.string(),
              body: z.string(),
              submittedAt: z
                .string()
                .nullish()
                .transform((value) => value ?? ''),
              commit: z
                .object({ oid: z.string() })
                .nullish()
                .transform((value) => value?.oid ?? ''),
              comments: z.object({
                nodes: z.array(z.object({ replyTo: z.object({ id: z.string() }).nullable() })),
              }),
            }),
          ),
        }),
      }),
    }),
  }),
});

const reviewsPagesSchema = z.array(reviewsPageSchema).nonempty();

/** The review harvest: every review, and the login the reading runs as. */
export interface ReviewsHarvest {
  readonly reviews: HarvestedReview[];
  /** The login the harvest was read as: the credential seats post under (`person-word.ts`). */
  readonly viewer: string;
}

/**
 * Parse the slurped multi-page `reviews` harvest into {@link HarvestedReview}s
 * and the login it was read as.
 *
 * @throws a ZodError when the input is not the expected slurped page-array
 *   shape (never a silent empty — an empty harvest must be a real empty page).
 */
export function parseReviewsHarvest(raw: unknown): ReviewsHarvest {
  const pages = reviewsPagesSchema.parse(raw);
  const reviews = pages
    .flatMap((page) => page.data.repository.pullRequest.reviews.nodes)
    .map((node) => ({
      id: node.id,
      author: reviewerLogin(node.author?.login ?? 'unknown'),
      authorKind: authorKindOf(node.author),
      association: node.authorAssociation,
      state: node.state,
      body: node.body,
      commitOid: node.commit,
      submittedAt: node.submittedAt,
      opensThread: node.comments.nodes.some((comment) => comment.replyTo === null),
    }));
  return { reviews, viewer: pages[0].data.viewer.login };
}
