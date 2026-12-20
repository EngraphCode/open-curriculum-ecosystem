import { describe, expect, it } from 'vitest';

import { parseAgentTaskList, parseAgentTaskView } from './agent-task-fields.js';
import { parseReviewsHarvest } from './review-harvest.js';
import { parseStateView } from './state-fields.js';
import { stateViewFixture } from './state-view-fixture.js';

/**
 * Boundary parsers for the D1 legs of `pr state`. Fixtures mirror shapes
 * verified live on 2026-07-21 (gh 2.x, PR #461 and the day's agent-task list):
 * autoMergeRequest null-when-unarmed; reviews with an EMPTY commit oid; a
 * User-shaped review request; CheckRun `name` / StatusContext `context` with
 * CheckRun `completedAt` anchoring checks-green.
 */

describe('parseStateView', () => {
  it('carries per-check verdicts BY NAME (CheckRun name, StatusContext context)', () => {
    const parsed = parseStateView(stateViewFixture());
    expect(parsed.namedChecks).toEqual([
      { name: 'secret-scan', bucket: 'passed', completedAt: '2026-07-21T10:33:35Z' },
      { name: 'run-quality-gates', bucket: 'passed', completedAt: '2026-07-21T10:41:02Z' },
      { name: 'legacy/status', bucket: 'passed', completedAt: null },
    ]);
    expect(parsed.checks).toEqual({ total: 3, passed: 3, failed: 0, pending: 0 });
  });

  it('keeps each check run’s completion time, and none while it is queued or running', () => {
    const parsed = parseStateView({
      ...stateViewFixture(),
      statusCheckRollup: [
        {
          __typename: 'CheckRun',
          name: 'copilot-pull-request-reviewer',
          status: 'COMPLETED',
          conclusion: 'SUCCESS',
          completedAt: '2026-11-13T12:15:36Z',
        },
        { __typename: 'CheckRun', name: 'queued', status: 'QUEUED', conclusion: null },
        {
          __typename: 'CheckRun',
          name: 'running',
          status: 'IN_PROGRESS',
          conclusion: null,
          completedAt: '0001-01-01T00:00:00Z',
        },
      ],
    });
    expect(parsed.namedChecks.map(({ name, completedAt }) => ({ name, completedAt }))).toEqual([
      { name: 'copilot-pull-request-reviewer', completedAt: '2026-11-13T12:15:36Z' },
      { name: 'queued', completedAt: null },
      { name: 'running', completedAt: null },
    ]);
  });

  it('anchors checksGreenAt on the LATEST completion when every green item is anchored, null otherwise', () => {
    const allAnchored = parseStateView({
      ...stateViewFixture(),
      statusCheckRollup: [
        {
          __typename: 'CheckRun',
          name: 'secret-scan',
          workflowName: 'CI',
          status: 'COMPLETED',
          conclusion: 'SUCCESS',
          completedAt: '2026-07-21T10:33:35Z',
        },
        {
          __typename: 'CheckRun',
          name: 'run-quality-gates',
          workflowName: 'CI',
          status: 'COMPLETED',
          conclusion: 'SUCCESS',
          completedAt: '2026-07-21T10:41:02Z',
        },
      ],
    });
    expect(allAnchored.checksGreenAt).toBe('2026-07-21T10:41:02Z');
    const notGreen = parseStateView({
      ...stateViewFixture(),
      statusCheckRollup: [
        { __typename: 'CheckRun', name: 'a', status: 'IN_PROGRESS', conclusion: null },
      ],
    });
    expect(notGreen.checksGreenAt).toBeNull();
  });

  it('a green item with NO timestamp makes checksGreenAt null — a partial anchor can pre-date the all-green moment (r4 regression)', () => {
    // The default fixture's `legacy/status` context is green with neither
    // completedAt nor startedAt: a max over PRESENT timestamps would anchor
    // the green moment at 10:41:02Z while the unanchored item's green moment
    // is unknown, so a time read from it would be wrong.
    expect(parseStateView(stateViewFixture()).checksGreenAt).toBeNull();
  });

  it('anchors on StatusContext startedAt when contexts are the only green items', () => {
    const parsed = parseStateView({
      ...stateViewFixture(),
      statusCheckRollup: [
        {
          __typename: 'StatusContext',
          context: 'Vercel',
          state: 'SUCCESS',
          startedAt: '2026-07-21T10:50:00Z',
        },
      ],
    });
    expect(parsed.checksGreenAt).toBe('2026-07-21T10:50:00Z');
  });

  it('reads autoMergeRequest null as unarmed and an object as armed', () => {
    expect(parseStateView(stateViewFixture()).autoMergeArmed).toBe(false);
    expect(
      parseStateView({
        ...stateViewFixture(),
        autoMergeRequest: { enabledAt: '2026-07-21T10:00:00Z', mergeMethod: 'MERGE' },
      }).autoMergeArmed,
    ).toBe(true);
  });

  it("keeps the pending requests of a person and a bot, and sets aside a team's", () => {
    // A team names no one; a person and a bot each owe the review asked of them.
    const parsed = parseStateView({
      ...stateViewFixture(),
      reviewRequests: [
        { __typename: 'User', login: 'a-person' },
        { __typename: 'Team', name: 'platform', slug: 'platform-team' },
        { __typename: 'Bot', login: 'a-review-bot' },
      ],
    });
    expect(parsed.reviewRequests).toEqual(['a-person', 'a-review-bot']);
    expect(parsed.teamRequests).toEqual(['platform-team']);
  });

  it('reads a pending request naming Copilot under any of its logins as the one Copilot reviewer', () => {
    const parsed = parseStateView({
      ...stateViewFixture(),
      reviewRequests: [{ __typename: 'Bot', login: 'Copilot' }],
    });
    expect(parsed.reviewRequests).toEqual(['copilot-pull-request-reviewer']);
  });

  it.each(['0001-01-01T00:00:00Z', 'not a time'])(
    'reads a completed check run whose completion time is %s as having none',
    (completedAt) => {
      const parsed = parseStateView({
        ...stateViewFixture(),
        statusCheckRollup: [
          {
            __typename: 'CheckRun',
            name: 'copilot-pull-request-reviewer',
            status: 'COMPLETED',
            conclusion: 'SUCCESS',
            completedAt,
          },
        ],
      });
      expect(parsed.namedChecks).toEqual([
        { name: 'copilot-pull-request-reviewer', bucket: 'passed', completedAt: null },
      ]);
    },
  );

  it('still refuses a request with no identity, of whatever kind', () => {
    expect(() =>
      parseStateView({ ...stateViewFixture(), reviewRequests: [{ __typename: 'User' }] }),
    ).toThrow();
  });

  it('normalises null rollup and null requests to empty (no-checks PRs parse)', () => {
    const parsed = parseStateView({
      ...stateViewFixture(),
      statusCheckRollup: null,
      reviewRequests: null,
    });
    expect(parsed.namedChecks).toEqual([]);
    expect(parsed.reviewRequests).toEqual([]);
    expect(parsed.checksGreenAt).toBeNull();
  });

  it('fails loud on a genuinely misshapen payload', () => {
    expect(() => parseStateView({ number: 'not-a-number' })).toThrow();
  });

  it('parses isDraft through (drafts are refused typed downstream) — r6 regression', () => {
    expect(parseStateView({ ...stateViewFixture(), isDraft: true }).isDraft).toBe(true);
    expect(parseStateView(stateViewFixture()).isDraft).toBe(false);
  });

  it('a review request with NO identity field fails loud at the boundary, never becomes reviewer "unknown" (r6 regression)', () => {
    expect(() => parseStateView({ ...stateViewFixture(), reviewRequests: [{}] })).toThrow(
      /identity field/,
    );
  });
});

/** One GraphQL reviews page carrying the given nodes, read as `a-viewer`. */
function reviewsPage(nodes: readonly unknown[]): unknown {
  return {
    data: { viewer: { login: 'a-viewer' }, repository: { pullRequest: { reviews: { nodes } } } },
  };
}

/** One review node as the harvest query reads it, with overrides. */
function reviewNode(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'PRR_1',
    author: { __typename: 'Bot', login: 'copilot-pull-request-reviewer' },
    authorAssociation: 'NONE',
    state: 'COMMENTED',
    body: 'Reviewed.',
    submittedAt: '2026-07-21T12:00:00Z',
    commit: { oid: 'f'.repeat(40) },
    comments: { nodes: [] },
    ...overrides,
  };
}

describe('parseReviewsHarvest', () => {
  it.each(['Copilot', 'copilot-pull-request-reviewer[bot]'])(
    'reads a review by Copilot as %s as a review by the one Copilot reviewer',
    (login) => {
      const { reviews } = parseReviewsHarvest([
        reviewsPage([reviewNode({ author: { __typename: 'Bot', login } })]),
      ]);
      expect(reviews[0]?.author).toBe('copilot-pull-request-reviewer');
    },
  );

  it('flattens all pages and normalises null author/commit/submittedAt', () => {
    const { reviews } = parseReviewsHarvest([
      reviewsPage([reviewNode()]),
      reviewsPage([
        reviewNode({
          id: 'PRR_2',
          author: null,
          body: 'Deleted account review.',
          submittedAt: null,
          commit: null,
        }),
      ]),
    ]);
    expect(reviews).toEqual([
      {
        id: 'PRR_1',
        author: 'copilot-pull-request-reviewer',
        authorKind: 'bot',
        association: 'NONE',
        state: 'COMMENTED',
        body: 'Reviewed.',
        submittedAt: '2026-07-21T12:00:00Z',
        commitOid: 'f'.repeat(40),
        opensThread: false,
      },
      {
        id: 'PRR_2',
        author: 'unknown',
        authorKind: 'other',
        association: 'NONE',
        state: 'COMMENTED',
        body: 'Deleted account review.',
        submittedAt: '',
        commitOid: '',
        opensThread: false,
      },
    ]);
  });

  it('reads a person by their account type, and any other type as neither person nor bot', () => {
    const { reviews } = parseReviewsHarvest([
      reviewsPage([
        reviewNode({ author: { __typename: 'User', login: 'a-person' } }),
        reviewNode({ author: { __typename: 'Organization', login: 'an-org' } }),
      ]),
    ]);
    expect(reviews.map((review) => review.authorKind)).toEqual(['person', 'other']);
  });

  it('reads whether a review opens a thread: a line comment that replies to none', () => {
    const { reviews } = parseReviewsHarvest([
      reviewsPage([
        reviewNode({ comments: { nodes: [{ replyTo: { id: 'PRRC_0' } }] } }),
        reviewNode({ comments: { nodes: [{ replyTo: { id: 'PRRC_0' } }, { replyTo: null }] } }),
      ]),
    ]);
    expect(reviews.map((review) => review.opensThread)).toEqual([false, true]);
  });

  it('carries the login the reading runs as', () => {
    expect(parseReviewsHarvest([reviewsPage([])]).viewer).toBe('a-viewer');
  });

  it('fails loud on an empty page array (a silent zero is the defect)', () => {
    expect(() => parseReviewsHarvest([])).toThrow();
  });

  it('fails loud on a review node without its account type', () => {
    expect(() =>
      parseReviewsHarvest([reviewsPage([reviewNode({ author: { login: 'a-person' } })])]),
    ).toThrow();
  });
});

describe('parseAgentTaskList / parseAgentTaskView', () => {
  it('parses the list shape (no PR number on this surface) with null-safe completedAt', () => {
    const runs = parseAgentTaskList([
      {
        id: 'run-1',
        name: 'Review from @a-person',
        createdAt: '2026-07-21T10:22:07Z',
        completedAt: null,
      },
    ]);
    expect(runs).toEqual([
      {
        id: 'run-1',
        name: 'Review from @a-person',
        createdAt: '2026-07-21T10:22:07Z',
        completedAt: null,
      },
    ]);
  });

  it('parses the view shape carrying the run→PR mapping', () => {
    expect(
      parseAgentTaskView({
        id: 'run-1',
        name: 'Review',
        completedAt: null,
        pullRequestNumber: 461,
        pullRequestUrl: 'https://github.com/oaknational/oak-open-curriculum-ecosystem/pull/461',
      }),
    ).toEqual({
      id: 'run-1',
      completedAt: null,
      pullRequestNumber: 461,
      pullRequestUrl: 'https://github.com/oaknational/oak-open-curriculum-ecosystem/pull/461',
    });
  });

  it('rejects a partial pair (a number without its URL) as an unknown shape', () => {
    // The vendor pairs the two fields; a half-mapped view must not read as
    // "an observed run for some other PR".
    expect(() =>
      parseAgentTaskView({ id: 'run-1', completedAt: null, pullRequestNumber: 461 }),
    ).toThrow();
  });

  it('rejects a one-sided null (the other key omitted) before normalising', () => {
    // The raw states are validated before null collapses to "absent": a key
    // missing beside an explicit null is not the vendor's shape and must not
    // read as "both absent, no mapping".
    expect(() =>
      parseAgentTaskView({ id: 'run-1', completedAt: null, pullRequestNumber: null }),
    ).toThrow();
    expect(() =>
      parseAgentTaskView({ id: 'run-1', completedAt: null, pullRequestUrl: null }),
    ).toThrow();
  });

  it('rejects one null beside one value', () => {
    expect(() =>
      parseAgentTaskView({
        id: 'run-1',
        completedAt: null,
        pullRequestNumber: null,
        pullRequestUrl: 'https://github.com/oaknational/oak-open-curriculum-ecosystem/pull/461',
      }),
    ).toThrow();
  });

  it('rejects a view carrying NEITHER pull-request key as an unknown shape', () => {
    // The vendor always sends both keys (explicit nulls for a PR-less run).
    // A view with neither is not a known shape: reading it as "no mapping"
    // would drop a live run for THIS PR as observed-and-unrelated, the
    // unsafe direction (adversarial review on #113, 2026-09-10).
    expect(() => parseAgentTaskView({ id: 'run-1', completedAt: null })).toThrow();
  });

  it('parses a PR-less view (explicit null PR fields — verified live 2026-09-09) as no mapping', () => {
    // `gh agent-task view` on a run that opened no pull request returns
    // `pullRequestNumber: null, pullRequestUrl: null`, not absent keys.
    expect(
      parseAgentTaskView({
        completedAt: '2026-09-06T20:37:00.148299674Z',
        id: 'aa61c92c-d7ad-4362-b5d5-a4cbdd941ff8',
        pullRequestNumber: null,
        pullRequestUrl: null,
      }),
    ).toEqual({
      id: 'aa61c92c-d7ad-4362-b5d5-a4cbdd941ff8',
      completedAt: '2026-09-06T20:37:00.148299674Z',
    });
  });

  it('reads a run with no pull request as unmapped, as gh reports it with null fields', () => {
    expect(
      parseAgentTaskView({
        id: 'run-2',
        completedAt: '2026-11-03T17:20:00Z',
        pullRequestNumber: null,
        pullRequestUrl: null,
      }),
    ).toEqual({ id: 'run-2', completedAt: '2026-11-03T17:20:00Z' });
  });

  it('fails loud on misshapen agent-task output', () => {
    expect(() => parseAgentTaskList({ not: 'an array' })).toThrow();
  });
});
