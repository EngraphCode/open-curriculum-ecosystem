import { NO_CONTENT, type ContentLeg } from '../content-binding.js';
import type { HarvestedReview } from '../review-harvest.js';
import type { RoundRequest } from '../round-requests.js';
import type { NamedCheck } from '../state-types.js';

/**
 * The reviews and the leg input the reviewer-leg specs start from: a tip, an
 * earlier commit, a Copilot review of the tip, and a leg input with nothing
 * requested, no check and no notice. Variation is expressed through
 * overrides at call sites.
 */

const TIP = 'a'.repeat(40);
export const OLD = 'b'.repeat(40);
export const T0 = '2026-07-21T12:00:00Z';

export function review(overrides: Partial<HarvestedReview>): HarvestedReview {
  return {
    author: 'copilot-pull-request-reviewer',
    state: 'COMMENTED',
    body: 'Reviewed.',
    commitOid: TIP,
    submittedAt: T0,
    ...overrides,
  };
}

export const base: {
  headRefOid: string;
  content: ContentLeg;
  roundRequests: readonly RoundRequest[];
  namedChecks: readonly NamedCheck[];
  notices: readonly { author: string; reportedAt: string }[];
  viewer: string;
} = {
  headRefOid: TIP,
  content: NO_CONTENT,
  roundRequests: [],
  namedChecks: [],
  notices: [],
  viewer: 'the-owner',
};
