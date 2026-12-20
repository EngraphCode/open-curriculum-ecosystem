import { z } from 'zod';

import { normaliseLogin, reviewerLogin } from './logins.js';
import { requestedReviewerSchema, type RoundRequest } from './round-requests.js';

/**
 * The request GitHub makes of a code owner. GitHub keeps one pending request
 * per reviewer, and it is the reviewer's latest request event; the event
 * does not say whether a code-owner rule made it. So when a reviewer's
 * pending request is marked a code owner's, their latest request event is
 * set aside: it is no round, and it holds nothing. A request that follows a
 * removal of the same reviewer is a seat's, and stays a round: to ask a code
 * owner already asked, a seat removes the request and requests again. Each
 * request set aside is named in the evidence (`settlement-evidence.ts`).
 *
 * @packageDocumentation
 */

/** The rounds that stand, and the requests set aside as GitHub's. */
export interface CodeOwnerReading {
  readonly rounds: RoundRequest[];
  readonly setAside: RoundRequest[];
}

/**
 * Set aside the latest request event of each reviewer GitHub has a pending
 * code-owner request of, unless it follows a removal of that reviewer.
 *
 * @param requests - The rounds read in the history, oldest first.
 * @param codeOwners - The normalised logins with a pending code-owner request.
 */
export function withoutCodeOwnerRequests(
  requests: readonly RoundRequest[],
  codeOwners: ReadonlySet<string>,
): CodeOwnerReading {
  const latest = new Map<string, RoundRequest>();
  for (const request of requests) {
    latest.set(normaliseLogin(request.reviewer), request);
  }
  const setAside = [...latest.entries()]
    .filter(([login, request]) => codeOwners.has(login) && request.afterRemoval !== true)
    .map(([, request]) => request);
  return {
    rounds: requests.filter((request) => !setAside.includes(request)),
    setAside,
  };
}

/** The evidence line for a request set aside as GitHub's. */
export function setAsideLine(request: RoundRequest): string {
  return `request set aside: ${request.reviewer} (${request.at}) — GitHub's pending request is a code owner's, so it holds nothing; to ask them, remove the request and request again`;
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
