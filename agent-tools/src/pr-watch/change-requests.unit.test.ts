import { describe, expect, it } from 'vitest';

import { standingChangeRequests } from './change-requests.js';
import type { HarvestedReview } from './review-harvest.js';
import { reviewerLegVerdict } from './settlement.js';
import { COPILOT, settledReading, TIP } from './state-reading-fixture.js';

/**
 * A change request holds the merge until its reviewer withdraws it: a
 * person by their own later approval, a bot or a deleted account also by
 * its dismissal. It holds whoever made it, requested or not, on any commit,
 * when its author is a bot, a deleted account, or a person who owns, belongs
 * to or collaborates on the repository; anyone else's holds nothing.
 */

const PERSON = 'a-colleague';

function by(at: string, overrides: Partial<HarvestedReview>): HarvestedReview {
  return {
    author: PERSON,
    authorKind: 'person',
    association: 'COLLABORATOR',
    state: 'COMMENTED',
    body: '',
    commitOid: TIP,
    submittedAt: `2026-07-21T12:${at}:00Z`,
    ...overrides,
  };
}

const CHANGES = { state: 'CHANGES_REQUESTED', body: 'Fix the parse.' };
const APPROVAL = { state: 'APPROVED' };

const VIEWER = 'the-owner';

function holders(reviews: readonly HarvestedReview[]): string[] {
  return standingChangeRequests(reviews, VIEWER).holding.map((standing) => standing.author);
}

describe('standingChangeRequests', () => {
  it.each([
    ['a collaborator’s change request', [by('10', CHANGES)], [PERSON]],
    [
      'a change request then a comment',
      [by('10', CHANGES), by('20', { body: 'And x.' })],
      [PERSON],
    ],
    ['a change request then an approval', [by('10', CHANGES), by('20', APPROVAL)], []],
    [
      'a person’s change request dismissed: only their approval withdraws it',
      [by('10', { state: 'DISMISSED', dismissedFrom: 'CHANGES_REQUESTED', body: 'Fix.' })],
      [PERSON],
    ],
    [
      'a change request then an approval dismissed by a push: no earlier opinion returns',
      [by('10', CHANGES), by('20', { state: 'DISMISSED', dismissedFrom: 'APPROVED' })],
      [],
    ],
    [
      'a change request under the shared credential, then a signed approval under it: the agent withdraws nothing',
      [
        by('10', { ...CHANGES, author: VIEWER, association: 'OWNER' }),
        by('20', {
          ...APPROVAL,
          author: VIEWER,
          association: 'OWNER',
          body: 'Done.\n\n— Seat (abc123)',
        }),
      ],
      [VIEWER],
    ],
    [
      'a change request under the shared credential, then an unsigned approval under it',
      [
        by('10', { ...CHANGES, author: VIEWER, association: 'OWNER' }),
        by('20', { ...APPROVAL, author: VIEWER, association: 'OWNER' }),
      ],
      [],
    ],
    [
      'a bot’s change request',
      [by('10', { ...CHANGES, author: 'a-bot', authorKind: 'bot', association: 'NONE' })],
      ['a-bot'],
    ],
    [
      'a bot’s change request dismissed',
      [
        by('10', {
          author: 'a-bot',
          authorKind: 'bot',
          state: 'DISMISSED',
          dismissedFrom: 'CHANGES_REQUESTED',
        }),
      ],
      [],
    ],
    [
      'a deleted account’s change request, beside another deleted account’s approval',
      [
        by('10', { ...CHANGES, author: 'unknown', authorKind: 'other', association: 'NONE' }),
        by('20', { ...APPROVAL, author: 'unknown', authorKind: 'other', association: 'NONE' }),
      ],
      ['unknown'],
    ],
  ])('%s', (_name, reviews, expected) => {
    expect(holders(reviews)).toEqual(expected);
  });

  it('a passer-by’s change request holds nothing, and is named', () => {
    const read = standingChangeRequests([by('10', { ...CHANGES, association: 'NONE' })], VIEWER);
    expect(read.holding).toEqual([]);
    expect(read.notHolding.map((standing) => standing.author)).toEqual([PERSON]);
  });
});

describe('reviewerLegVerdict — a change request that holds', () => {
  it('reads CHANGES-REQUESTED beside a satisfied bot, from a person never requested', () => {
    const reading = settledReading();
    const verdict = reviewerLegVerdict({
      ...reading,
      reviews: [...reading.reviews, by('06', CHANGES)],
      expectedReviewers: [COPILOT, PERSON],
    });
    expect(verdict.state).toBe('CHANGES-REQUESTED');
    expect(verdict.evidence[0]).toContain(PERSON);
  });

  it('reads CHANGES-REQUESTED when no one else is a reviewer', () => {
    const verdict = reviewerLegVerdict(
      settledReading({ reviews: [by('06', { ...CHANGES, body: '' })], expectedReviewers: [] }),
    );
    expect(verdict.state).toBe('CHANGES-REQUESTED');
  });

  it('a person’s change request no longer holds once they approve', () => {
    const reading = settledReading();
    const verdict = reviewerLegVerdict({
      ...reading,
      reviews: [...reading.reviews, by('06', CHANGES), by('07', APPROVAL)],
      expectedReviewers: [COPILOT, PERSON],
    });
    expect(verdict.state).toBe('SETTLE-READY');
  });
});
