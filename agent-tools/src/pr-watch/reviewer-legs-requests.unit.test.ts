import { describe, expect, it } from 'vitest';

import { expectedReviewersOf } from './expected-reviewers.js';
import { computeReviewerLegs } from './reviewer-legs.js';
import type { HarvestedReview } from './review-harvest.js';
import { parseRequestsHarvest } from './round-requests.js';
import { base, OLD, review } from './test-helpers/reviewer-leg-fixtures.js';

// A review requested of a person ends with any review of theirs that has
// landed: an approval or a change request with no body, or a review made of
// line comments alone, is their answer. A bot's review answers only with a
// body.
describe('computeReviewerLegs — a review requested of a person', () => {
  const PERSON = 'a-colleague';
  const ASKED = '2026-07-21T12:00:00Z';
  const LATER = '2026-07-21T12:10:00Z';

  function personLeg(reviews: readonly HarvestedReview[]) {
    return computeReviewerLegs({
      ...base,
      expectedReviewers: [PERSON],
      reviews,
      reviewRequests: [],
      roundRequests: [{ reviewer: PERSON, at: ASKED, person: true }],
    })[0];
  }

  it('an approval with no body ends the request and satisfies the leg', () => {
    const leg = personLeg([
      review({ author: PERSON, state: 'APPROVED', body: '', submittedAt: LATER }),
    ]);
    expect(leg?.state).toBe('SATISFIED');
  });

  it('a comment review with a body ends the request and satisfies the leg', () => {
    const leg = personLeg([review({ author: PERSON, body: 'Looks right.', submittedAt: LATER })]);
    expect(leg?.state).toBe('SATISFIED');
  });

  it('an empty comment review under their login is a thread reply’s artefact: the leg stays OWED', () => {
    // A reply to a review thread creates an empty COMMENTED review under the
    // replier's login, and an agent replies under the owner's credential.
    const leg = personLeg([review({ author: PERSON, body: '', submittedAt: LATER })]);
    expect(leg?.state).toBe('OWED');
  });

  it('a change request of theirs holds the leg OWED until they approve', () => {
    const leg = personLeg([
      review({ author: PERSON, state: 'CHANGES_REQUESTED', body: '', submittedAt: LATER }),
    ]);
    expect(leg?.state).toBe('OWED');
  });

  it('a change request stands through a later comment review of theirs', () => {
    const leg = personLeg([
      review({ author: PERSON, state: 'CHANGES_REQUESTED', body: 'Fix x.', submittedAt: LATER }),
      review({ author: PERSON, body: 'One more note.', submittedAt: '2026-07-21T12:20:00Z' }),
    ]);
    expect(leg?.state).toBe('OWED');
  });

  it('a later approval ends the change request and satisfies the leg', () => {
    const leg = personLeg([
      review({ author: PERSON, state: 'CHANGES_REQUESTED', body: 'Fix x.', submittedAt: LATER }),
      review({ author: PERSON, state: 'APPROVED', body: '', submittedAt: '2026-07-21T12:20:00Z' }),
    ]);
    expect(leg?.state).toBe('SATISFIED');
  });

  it('a review of line comments that open a thread ends the request and satisfies the leg', () => {
    const leg = personLeg([
      review({ author: PERSON, body: '', opensThread: true, submittedAt: LATER }),
    ]);
    expect(leg?.state).toBe('SATISFIED');
  });

  it('under the shared credential an unsigned comment is no answer: the leg stays OWED', () => {
    const leg = computeReviewerLegs({
      ...base,
      viewer: PERSON,
      expectedReviewers: [PERSON],
      reviews: [review({ author: PERSON, body: 'Done.', opensThread: true, submittedAt: LATER })],
      reviewRequests: [],
      roundRequests: [{ reviewer: PERSON, at: ASKED, person: true }],
    })[0];
    expect(leg?.state).toBe('OWED');
  });

  it('under the shared credential an approval is that person’s answer', () => {
    const leg = computeReviewerLegs({
      ...base,
      viewer: PERSON,
      expectedReviewers: [PERSON],
      reviews: [review({ author: PERSON, state: 'APPROVED', body: '', submittedAt: LATER })],
      reviewRequests: [],
      roundRequests: [{ reviewer: PERSON, at: ASKED, person: true }],
    })[0];
    expect(leg?.state).toBe('SATISFIED');
  });

  it('a person never asked is read as a person by their account: an empty approval satisfies', () => {
    const leg = computeReviewerLegs({
      ...base,
      expectedReviewers: [PERSON],
      reviews: [
        review({
          author: PERSON,
          authorKind: 'person',
          state: 'APPROVED',
          body: '',
          submittedAt: LATER,
        }),
      ],
      reviewRequests: [],
      roundRequests: [],
    })[0];
    expect(leg?.state).toBe('SATISFIED');
  });

  it('a review by an account that is neither person nor bot serves no leg', () => {
    const leg = computeReviewerLegs({
      ...base,
      expectedReviewers: ['an-org'],
      reviews: [review({ author: 'an-org', authorKind: 'other', body: 'Reviewed.' })],
      reviewRequests: [],
      roundRequests: [],
    })[0];
    expect(leg?.state).toBe('SKIPPED');
  });

  it('a PENDING review of theirs has not landed: the leg stays OWED', () => {
    const leg = personLeg([
      review({ author: PERSON, state: 'PENDING', body: '', submittedAt: LATER }),
    ]);
    expect(leg?.state).toBe('OWED');
  });

  it('a signed self-reply under their login neither answers nor satisfies: the leg stays OWED', () => {
    const leg = personLeg([
      review({
        author: PERSON,
        body: 'Fixed at source.\n\n— Moth mends Dreamscape (92e9d6)',
        submittedAt: LATER,
      }),
    ]);
    expect(leg?.state).toBe('OWED');
  });

  it('a bot keeps the body requirement: its empty approval after a request leaves the leg OWED', () => {
    const leg = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [review({ state: 'APPROVED', body: '', submittedAt: LATER })],
      reviewRequests: [],
      roundRequests: [{ reviewer: 'copilot-pull-request-reviewer', at: ASKED }],
    })[0];
    expect(leg?.state).toBe('OWED');
  });
});

function requestPage(nodes: readonly unknown[]): unknown {
  return { data: { repository: { pullRequest: { timelineItems: { nodes } } } } };
}

describe('computeReviewerLegs — the reviewer a request and a review name', () => {
  it('a request naming Copilot and a review by copilot-pull-request-reviewer[bot] form one leg, satisfied', () => {
    const roundRequests = parseRequestsHarvest([
      requestPage([
        {
          __typename: 'ReviewRequestedEvent',
          createdAt: '2026-07-21T11:50:00Z',
          requestedReviewer: { __typename: 'Bot', login: 'Copilot' },
        },
      ]),
    ]);
    const reviews = [review({ author: 'copilot-pull-request-reviewer[bot]' })];
    const expectedReviewers = expectedReviewersOf({
      author: 'a-person',
      pending: [],
      rounds: roundRequests,
      connectors: [],
      viewer: 'the-owner',
      reviews,
    });
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers,
      reviews,
      reviewRequests: [],
      roundRequests,
    });
    expect(legs.map((leg) => leg.state)).toEqual(['SATISFIED']);
  });

  it('a request removed after it was made ends it: a reviewer whose standing review is of an earlier commit owes nothing', () => {
    const roundRequests = parseRequestsHarvest([
      requestPage([
        {
          __typename: 'ReviewRequestedEvent',
          createdAt: '2026-07-21T11:50:00Z',
          requestedReviewer: { __typename: 'Bot', login: 'copilot-pull-request-reviewer' },
        },
        {
          __typename: 'ReviewRequestRemovedEvent',
          createdAt: '2026-07-21T11:55:00Z',
          requestedReviewer: { __typename: 'Bot', login: 'copilot-pull-request-reviewer' },
        },
      ]),
    ]);
    const legs = computeReviewerLegs({
      ...base,
      expectedReviewers: ['copilot-pull-request-reviewer'],
      reviews: [review({ commitOid: OLD, submittedAt: '2026-07-21T11:00:00Z' })],
      reviewRequests: [],
      roundRequests,
    });
    expect(legs[0]?.state).toBe('UNOWED');
  });

  it('a reviewer whose every request was removed, and who has not reviewed, is not expected', () => {
    const roundRequests = parseRequestsHarvest([
      requestPage([
        {
          __typename: 'ReviewRequestedEvent',
          createdAt: '2026-07-21T11:50:00Z',
          requestedReviewer: { __typename: 'User', login: 'a-colleague' },
        },
        {
          __typename: 'ReviewRequestRemovedEvent',
          createdAt: '2026-07-21T11:55:00Z',
          requestedReviewer: { __typename: 'User', login: 'a-colleague' },
        },
      ]),
    ]);
    expect(
      expectedReviewersOf({
        author: 'a-person',
        pending: [],
        rounds: roundRequests,
        connectors: [],
        viewer: 'the-owner',
        reviews: [],
      }),
    ).toEqual([]);
  });
});

// A round asked of a reviewer after their review of the tip asks for a fresh
// review: the earlier review, of the same commit, does not answer it.
describe('computeReviewerLegs — a review asked again on the same tip', () => {
  const PERSON = 'a-colleague';
  const REVIEWED = '2026-07-21T12:00:00Z';
  const ASKED_AGAIN = '2026-07-21T12:10:00Z';

  it('a person asked again after reviewing the tip owes a fresh review: the leg is OWED', () => {
    const leg = computeReviewerLegs({
      ...base,
      expectedReviewers: [PERSON],
      reviews: [review({ author: PERSON, state: 'APPROVED', submittedAt: REVIEWED })],
      reviewRequests: [PERSON],
      roundRequests: [{ reviewer: PERSON, at: ASKED_AGAIN, person: true }],
    })[0];
    expect(leg?.state).toBe('OWED');
  });

  it('a review landed after the round asked again satisfies the leg', () => {
    const leg = computeReviewerLegs({
      ...base,
      expectedReviewers: [PERSON],
      reviews: [
        review({ author: PERSON, state: 'APPROVED', submittedAt: REVIEWED }),
        review({ author: PERSON, state: 'APPROVED', submittedAt: '2026-07-21T12:20:00Z' }),
      ],
      reviewRequests: [],
      roundRequests: [{ reviewer: PERSON, at: ASKED_AGAIN, person: true }],
    })[0];
    expect(leg?.state).toBe('SATISFIED');
  });
});
