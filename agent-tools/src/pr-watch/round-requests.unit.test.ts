import { describe, expect, it } from 'vitest';

import type { CompletionComment } from './completion-comments.js';
import { parseCodeOwnerRequestsHarvest } from './code-owner-requests.js';
import { parseDismissalsHarvest } from './dismissals.js';
import { CODEX_CONNECTOR_LOGIN } from './logins.js';
import { commentRequests, parseRequestsHarvest, roundAwaiter } from './round-requests.js';

/**
 * The rounds asked of each reviewer, read from the pull request's history
 * because GitHub's pending `reviewRequests` never lists a bot and a Codex
 * round is asked by a comment: review-request events, of a bot or a person,
 * and `@codex review` comments. A review bound only by content waits for a
 * round asked of its reviewer after it landed.
 */

const COPILOT = 'copilot-pull-request-reviewer';
const LANDED = '2026-07-21T11:30:00Z';

function page(nodes: readonly unknown[]): unknown {
  return { data: { repository: { pullRequest: { timelineItems: { nodes } } } } };
}

function requested(requestedReviewer: unknown, createdAt = '2026-07-21T11:40:00Z'): unknown {
  return { __typename: 'ReviewRequestedEvent', createdAt, requestedReviewer };
}

function removed(requestedReviewer: unknown, createdAt: string): unknown {
  return { __typename: 'ReviewRequestRemovedEvent', createdAt, requestedReviewer };
}

function dismissed(reviewId: string | null, previousReviewState: string): unknown {
  return {
    __typename: 'ReviewDismissedEvent',
    createdAt: '2026-07-21T11:50:00Z',
    previousReviewState,
    review: reviewId === null ? null : { id: reviewId },
  };
}

describe('parseDismissalsHarvest', () => {
  it('reads each dismissal as the review it dismissed and that review’s state before it', () => {
    expect(
      parseDismissalsHarvest([
        page([
          requested({ __typename: 'User', login: 'a-person' }),
          dismissed('PRR_1', 'CHANGES_REQUESTED'),
        ]),
        page([dismissed('PRR_2', 'APPROVED'), dismissed(null, 'APPROVED')]),
      ]),
    ).toEqual([
      { reviewId: 'PRR_1', previousState: 'CHANGES_REQUESTED' },
      { reviewId: 'PRR_2', previousState: 'APPROVED' },
    ]);
  });

  it('leaves dismissals out of the rounds asked', () => {
    expect(parseRequestsHarvest([page([dismissed('PRR_1', 'APPROVED')])])).toEqual([]);
  });
});

function comment(overrides: Partial<CompletionComment>): CompletionComment {
  return {
    id: 'IC_1',
    author: 'el-graphael',
    body: '@codex review',
    createdAt: '2026-07-21T11:40:00Z',
    lastEdit: null,
    ...overrides,
  };
}

describe('parseRequestsHarvest', () => {
  it('reads a request of a bot, across pages, as a round asked of it', () => {
    const rounds = parseRequestsHarvest([
      page([requested({ __typename: 'Bot', login: COPILOT })]),
      page([requested({ __typename: 'Bot', login: 'second-bot' }, '2026-07-21T11:41:00Z')]),
    ]);
    expect(rounds).toEqual([
      { reviewer: COPILOT, at: '2026-07-21T11:40:00Z' },
      { reviewer: 'second-bot', at: '2026-07-21T11:41:00Z' },
    ]);
  });

  it('reads a request of a person as a round asked of them, as a request of a bot is', () => {
    const rounds = parseRequestsHarvest([
      page([
        requested({ __typename: 'User', login: 'a-person' }),
        requested({ __typename: 'Bot', login: COPILOT }, '2026-07-21T11:41:00Z'),
      ]),
    ]);
    expect(rounds).toEqual([
      { reviewer: 'a-person', at: '2026-07-21T11:40:00Z', person: true },
      { reviewer: COPILOT, at: '2026-07-21T11:41:00Z' },
    ]);
  });

  it.each(['Copilot', 'copilot-pull-request-reviewer', 'copilot-pull-request-reviewer[bot]'])(
    'reads a request naming Copilot as %s as a round asked of the one Copilot reviewer',
    (login) => {
      expect(parseRequestsHarvest([page([requested({ __typename: 'Bot', login })])])).toEqual([
        { reviewer: COPILOT, at: '2026-07-21T11:40:00Z' },
      ]);
    },
  );

  it('ends a request removed after it, of the same reviewer, and no other', () => {
    const rounds = parseRequestsHarvest([
      page([
        requested({ __typename: 'User', login: 'a-person' }, '2026-07-21T11:40:00Z'),
        requested({ __typename: 'Bot', login: 'Copilot' }, '2026-07-21T11:40:00Z'),
        removed({ __typename: 'User', login: 'A-Person' }, '2026-07-21T11:45:00Z'),
        removed({ __typename: 'Bot', login: 'second-bot' }, '2026-07-21T11:45:00Z'),
      ]),
    ]);
    expect(rounds).toEqual([{ reviewer: COPILOT, at: '2026-07-21T11:40:00Z' }]);
  });

  it('ends a request removed in the same second it was made', () => {
    const at = '2026-07-21T11:40:00Z';
    const rounds = parseRequestsHarvest([
      page([
        requested({ __typename: 'Bot', login: COPILOT }, at),
        removed({ __typename: 'Bot', login: COPILOT }, at),
      ]),
    ]);
    expect(rounds).toEqual([]);
  });

  it('keeps a request made again after a removal: the removal ends only the request before it', () => {
    const rounds = parseRequestsHarvest([
      page([
        requested({ __typename: 'Bot', login: COPILOT }, '2026-07-21T11:40:00Z'),
        removed({ __typename: 'Bot', login: COPILOT }, '2026-07-21T11:45:00Z'),
        requested({ __typename: 'Bot', login: COPILOT }, '2026-07-21T11:50:00Z'),
      ]),
    ]);
    expect(rounds).toEqual([{ reviewer: COPILOT, at: '2026-07-21T11:50:00Z', afterRemoval: true }]);
  });

  it('keeps a request made again in the same second as the removal before it: the timeline order says which came first', () => {
    const at = '2026-07-21T11:40:00Z';
    const rounds = parseRequestsHarvest([
      page([
        requested({ __typename: 'Bot', login: COPILOT }, '2026-07-21T11:30:00Z'),
        removed({ __typename: 'Bot', login: COPILOT }, at),
        requested({ __typename: 'Bot', login: COPILOT }, at),
      ]),
    ]);
    expect(rounds).toEqual([{ reviewer: COPILOT, at, afterRemoval: true }]);
  });

  it('parses a request of a team, a mannequin or a deleted account, and asks no round by it', () => {
    // A team names no one, a mannequin is an imported placeholder that never
    // reviews, and null is a deleted account.
    const rounds = parseRequestsHarvest([
      page([
        requested({ __typename: 'Team', slug: 'maintainers' }),
        requested({ __typename: 'Mannequin', login: 'imported' }),
        requested(null),
      ]),
    ]);
    expect(rounds).toEqual([]);
  });

  it.each<[string, unknown]>([
    ['an empty slurp', []],
    [
      'a request with no time',
      [page([{ __typename: 'ReviewRequestedEvent', requestedReviewer: null }])],
    ],
    ['a time that is not a timestamp', [page([requested(null, 'yesterday')])]],
    ['an unknown event', [page([{ __typename: 'MergedEvent', createdAt: LANDED }])]],
    [
      'a ready-for-review event, which asks no round',
      [page([{ __typename: 'ReadyForReviewEvent', createdAt: LANDED }])],
    ],
    [
      'a removal with no time',
      [page([{ __typename: 'ReviewRequestRemovedEvent', requestedReviewer: null }])],
    ],
    ['a bot request with no login', [page([requested({ __typename: 'Bot' })])]],
    [
      'a reviewer of an unknown kind',
      [page([requested({ __typename: 'EnterpriseTeam', login: 'x' })])],
    ],
  ])('refuses %s as misshapen input', (_what, raw) => {
    expect(() => parseRequestsHarvest(raw)).toThrow();
  });
});

function pending(nodes: readonly unknown[]): unknown {
  return { data: { repository: { pullRequest: { reviewRequests: { nodes } } } } };
}

describe('parseCodeOwnerRequestsHarvest', () => {
  it('reads the pending requests GitHub made for a code owner, of a person, a bot or a team, and no other', () => {
    expect(
      parseCodeOwnerRequestsHarvest([
        pending([
          { asCodeOwner: true, requestedReviewer: { __typename: 'User', login: 'the-owner' } },
          { asCodeOwner: true, requestedReviewer: { __typename: 'Team', slug: 'maintainers' } },
          { asCodeOwner: false, requestedReviewer: { __typename: 'User', login: 'a-colleague' } },
          { asCodeOwner: true, requestedReviewer: null },
        ]),
      ]),
    ).toEqual(['the-owner', 'maintainers']);
  });

  it.each<[string, unknown]>([
    ['an empty slurp', []],
    [
      'a request with no code-owner mark',
      [pending([{ requestedReviewer: { __typename: 'User', login: 'the-owner' } }])],
    ],
  ])('refuses %s as misshapen input', (_what, raw) => {
    expect(() => parseCodeOwnerRequestsHarvest(raw)).toThrow();
  });
});

describe('commentRequests', () => {
  it('reads an `@codex review` comment as a round asked of the Codex connector, wherever it sits', () => {
    expect(
      commentRequests([
        comment({ body: '@codex review' }),
        comment({ body: 'Synced with the base.\n\n@Codex Review please', createdAt: LANDED }),
      ]),
    ).toEqual([
      { reviewer: CODEX_CONNECTOR_LOGIN, at: '2026-07-21T11:40:00Z' },
      { reviewer: CODEX_CONNECTOR_LOGIN, at: LANDED },
    ]);
  });

  it.each<[string, Partial<CompletionComment>]>([
    [
      'the connector quoting its own trigger',
      { author: CODEX_CONNECTOR_LOGIN, body: 'Comment @codex review.' },
    ],
    ['a mention inside a code span', { body: 'post an `@codex review` comment' }],
    ['a mention inside double quotation', { body: 'The note said "@codex review" was posted.' }],
    ['a mention on a quoted line', { body: '> @codex review\n\nAnswered above.' }],
    ['a mention inside a fenced code block', { body: 'Run:\n```\n@codex review\n```\n' }],
    ['another request of the connector', { body: '@codex address that feedback' }],
    ['a comment with no mention', { body: 'Cured in SHA:abc.' }],
  ])('reads no round from %s', (_what, overrides) => {
    expect(commentRequests([comment(overrides)])).toEqual([]);
  });
});

describe('roundAwaiter', () => {
  const review = { submittedAt: LANDED };

  it('holds a review when a round was asked of its reviewer after it landed', () => {
    const later = roundAwaiter(
      COPILOT,
      [],
      [{ reviewer: 'Copilot-Pull-Request-Reviewer', at: '2026-07-21T11:40:00Z' }],
    );
    expect(later(review)).toBe(true);
  });

  it('lets a review stand that landed in the same second the round was asked: it answers that round', () => {
    const same = roundAwaiter(COPILOT, [], [{ reviewer: 'Copilot', at: LANDED }]);
    expect(same(review)).toBe(false);
  });

  it('lets a review stand when every round asked of its reviewer came before it', () => {
    const awaits = roundAwaiter(COPILOT, [], [{ reviewer: COPILOT, at: '2026-07-21T11:00:00Z' }]);
    expect(awaits(review)).toBe(false);
  });

  it('lets a review stand when the round after it was asked of another reviewer', () => {
    const awaits = roundAwaiter(
      COPILOT,
      ['a-person'],
      [{ reviewer: CODEX_CONNECTOR_LOGIN, at: '2026-07-21T11:40:00Z' }],
    );
    expect(awaits(review)).toBe(false);
  });

  it('holds every review of a reviewer GitHub lists a pending request of', () => {
    expect(roundAwaiter(COPILOT, ['Copilot-Pull-Request-Reviewer'], [])(review)).toBe(true);
  });

  it('holds a review with no landing time when any round was asked of its reviewer', () => {
    const awaits = roundAwaiter(COPILOT, [], [{ reviewer: COPILOT, at: '2026-07-21T11:00:00Z' }]);
    expect(awaits({ submittedAt: '' })).toBe(true);
  });
});
