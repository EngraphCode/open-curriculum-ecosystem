import { describe, expect, it } from 'vitest';

import { expectedReviewersOf } from './expected-reviewers.js';
import { computeReviewerLegs } from './reviewer-legs.js';
import type { HarvestedReview } from './review-harvest.js';
import { base, OLD, review } from './test-helpers/reviewer-leg-fixtures.js';

/**
 * A dismissed review serves nothing and stands for nothing: it satisfies no
 * leg, and a reviewer whose latest review is dismissed owes a review on
 * every tip. It landed, so it ended the request it answered, and its author
 * stays a reviewer.
 */

const PERSON = 'a-colleague';
const ASKED = '2026-07-21T11:00:00Z';
const LATER = '2026-07-21T12:10:00Z';

function dismissed(overrides: Partial<HarvestedReview>): HarvestedReview {
  return review({
    author: PERSON,
    authorKind: 'person',
    state: 'DISMISSED',
    dismissedFrom: 'APPROVED',
    body: '',
    submittedAt: LATER,
    ...overrides,
  });
}

function legOf(reviews: readonly HarvestedReview[], asked: boolean) {
  return computeReviewerLegs({
    ...base,
    expectedReviewers: [PERSON],
    reviews,
    reviewRequests: [],
    roundRequests: asked ? [{ reviewer: PERSON, at: ASKED, person: true }] : [],
  })[0];
}

describe('computeReviewerLegs — a dismissed review', () => {
  it('an approval of the tip dismissed ends the request and satisfies nothing: SKIPPED', () => {
    const leg = legOf([dismissed({})], true);
    expect(leg).toMatchObject({ state: 'SKIPPED', skipReason: 'unanswered' });
  });

  it('an approval of an earlier commit dismissed is no standing review: not UNOWED', () => {
    expect(legOf([dismissed({ commitOid: OLD })], false)?.state).toBe('SKIPPED');
  });

  it('a dismissal after an earlier comment review rules out UNOWED', () => {
    const leg = legOf(
      [
        review({ author: PERSON, authorKind: 'person', body: 'Looks fine.', commitOid: OLD }),
        dismissed({ commitOid: OLD, submittedAt: LATER }),
      ],
      false,
    );
    expect(leg?.state).toBe('SKIPPED');
  });

  it('a dismissal in the same second as an earlier comment review rules out UNOWED', () => {
    const leg = legOf(
      [
        review({
          author: PERSON,
          authorKind: 'person',
          body: 'Looks fine.',
          commitOid: OLD,
          submittedAt: LATER,
        }),
        dismissed({ commitOid: OLD, submittedAt: LATER }),
      ],
      false,
    );
    expect(leg?.state).toBe('SKIPPED');
  });

  it('a bot’s dismissed review with a body satisfies nothing', () => {
    const leg = computeReviewerLegs({
      ...base,
      expectedReviewers: ['a-bot'],
      reviews: [review({ author: 'a-bot', authorKind: 'bot', state: 'DISMISSED', body: 'LGTM' })],
      reviewRequests: [],
      roundRequests: [],
    })[0];
    expect(leg?.state).toBe('SKIPPED');
  });

  it('its author stays a reviewer', () => {
    expect(
      expectedReviewersOf({
        author: 'app/a-merge-bot',
        pending: [],
        rounds: [],
        connectors: [],
        viewer: 'the-owner',
        reviews: [dismissed({})],
      }),
    ).toEqual([PERSON]);
  });
});
