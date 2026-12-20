import { describe, expect, it } from 'vitest';

import { syntheticPatchId, textHasher } from './content-fixture.js';
import type { GhCommandExecutor } from './gh.js';
import { localReviewBody } from './local-review-format.js';
import { readPrStateReading } from './state-gh.js';
import type { StateViewSeed } from './state-view-fixture.js';

/**
 * The state reading carries the content leg: the base from the view, the
 * reviewed commits from both transports' harvests, each diff from the
 * compare endpoint. The fake gh answers the surfaces it models, by endpoint
 * and media type, and fails anything else; each fake diff is a patch-id's
 * text, which the fake hasher reads back. No real gh or git.
 */

const HEAD = 'f'.repeat(40);
const BEFORE_SYNC = 'e'.repeat(40);
/** A head the view names that the commit listing, read separately, does not yet hold. */
const PUSHED = 'd'.repeat(40);
const HEAD_PATCH = syntheticPatchId('1');
const BEFORE_PATCH = syntheticPatchId('2');
const CODEX = 'chatgpt-codex-connector';
const COPILOT = 'copilot-pull-request-reviewer';

const OPEN_VIEW: StateViewSeed = {
  number: 7,
  url: 'https://github.com/acme/widgets/pull/7',
  author: { login: 'app/el-graphael' },
  state: 'OPEN',
  isDraft: false,
  mergeable: 'MERGEABLE',
  mergeStateStatus: 'BLOCKED',
  headRefOid: HEAD,
  baseRefName: 'trunk',
  statusCheckRollup: [],
  autoMergeRequest: null,
  reviewRequests: [],
};

function page(connection: string, nodes: readonly unknown[]): string {
  return JSON.stringify([
    {
      data: {
        viewer: { login: 'the-owner' },
        repository: { pullRequest: { [connection]: { nodes } } },
      },
    },
  ]);
}

const DIFFS = new Map([
  [`repos/acme/widgets/compare/refs/heads/trunk...${HEAD}`, `${HEAD_PATCH}\n`],
  [`repos/acme/widgets/compare/refs/heads/trunk...${BEFORE_SYNC}`, `${BEFORE_PATCH}\n`],
  [`repos/acme/widgets/compare/refs/heads/trunk...${PUSHED}`, `${HEAD_PATCH}\n`],
]);

interface Harvests {
  readonly reviews: readonly unknown[];
  readonly comments: readonly unknown[];
  readonly requests?: readonly unknown[];
  readonly pending?: readonly unknown[];
}

// Each harvest query, by the connection it reads, and the page it is answered with.
function harvestAnswers(harvests: Harvests): readonly (readonly [string, () => string])[] {
  // The reviews query reads each review's comments too, so it is matched first.
  return [
    ['reviews(', () => page('reviews', harvests.reviews)],
    [
      'reviewThreads',
      () =>
        JSON.stringify([
          {
            data: { repository: { pullRequest: { reviewThreads: { totalCount: 0, nodes: [] } } } },
          },
        ]),
    ],
    ['comments(', () => page('comments', harvests.comments)],
    [
      'commits(',
      () => page('commits', [{ commit: { oid: BEFORE_SYNC } }, { commit: { oid: HEAD } }]),
    ],
    ['reviewRequests(', () => page('reviewRequests', harvests.pending ?? [])],
    ['timelineItems(', () => page('timelineItems', harvests.requests ?? [])],
  ];
}

function harvestFor(query: string, harvests: Harvests): string | undefined {
  return harvestAnswers(harvests).find(([marker]) => query.includes(marker))?.[1]();
}

/** The fake's answer to a REST call: the compare endpoint's diff when asked for in diff media type, nothing otherwise. */
function restAnswer(args: readonly string[], endpoint: string): string | undefined {
  return args.includes('Accept: application/vnd.github.diff') ? DIFFS.get(endpoint) : undefined;
}

function github(harvests: Harvests, view: StateViewSeed): GhCommandExecutor {
  return (_file, args) => {
    const query = args.find((arg) => arg.startsWith('query='));
    const endpoint = args.find((arg) => arg.startsWith('repos/')) ?? '';
    let answer: string | undefined;
    switch (args[0]) {
      case 'pr':
        answer = JSON.stringify(view);
        break;
      case 'agent-task':
        answer = '[]';
        break;
      case 'api':
        answer = query === undefined ? restAnswer(args, endpoint) : harvestFor(query, harvests);
        break;
      default:
        answer = undefined;
    }
    if (answer === undefined) {
      throw new Error(`unexpected gh argv: ${args.join(' ')}`);
    }
    return answer;
  };
}

function reading(
  harvests: Harvests,
  view: StateViewSeed = OPEN_VIEW,
  localReviewAccount: string | null = null,
) {
  return readPrStateReading({
    target: { number: 7, repo: 'acme/widgets' },
    execFileSync: github(harvests, view),
    patchIdOf: textHasher,
    localReviewAccount,
  });
}

describe('readPrStateReading — the content leg', () => {
  const review = {
    id: 'PRR_1',
    author: { __typename: 'Bot', login: COPILOT },
    authorAssociation: 'NONE',
    comments: { nodes: [] },
    state: 'COMMENTED',
    body: 'Reviewed.',
    submittedAt: '2026-07-21T12:00:00Z',
    commit: { oid: BEFORE_SYNC },
  };

  it("reads a reviewed commit's content against the view's base, for the named repository", () => {
    expect(reading({ reviews: [review], comments: [] }).content).toStrictEqual({
      kind: 'read',
      head: HEAD_PATCH,
      reviewed: [{ oid: BEFORE_SYNC, content: { kind: 'id', id: BEFORE_PATCH } }],
    });
  });

  it("reads the commit a completion comment names, the reviewer's second transport", () => {
    const comment = {
      id: 'IC_1',
      url: 'https://github.com/acme/widgets/pull/42#issuecomment-1',
      author: { __typename: 'Bot', login: CODEX },
      body: `Codex Review: Didn't find any major issues.\n\n**Reviewed commit:** \`${BEFORE_SYNC.slice(0, 10)}\`\n`,
      createdAt: '2026-07-21T12:10:00Z',
      lastEditedAt: null,
      editor: null,
      isMinimized: false,
    };
    expect(reading({ reviews: [], comments: [comment] }).content).toMatchObject({
      kind: 'read',
      reviewed: [{ oid: BEFORE_SYNC, content: { kind: 'id', id: BEFORE_PATCH } }],
    });
  });

  it("reads the commit a local review names, when told the tool's own account", () => {
    const local = {
      id: 'IC_9',
      url: 'https://github.com/acme/widgets/pull/42#issuecomment-9',
      author: { __typename: 'Bot', login: 'el-graphael' },
      body: localReviewBody({
        reviewer: 'code-expert',
        commit: BEFORE_SYNC,
        report: '**Verdict**: APPROVED',
      }),
      createdAt: '2026-07-21T12:10:00Z',
      lastEditedAt: null,
      editor: null,
      isMinimized: false,
    };
    const read = reading({ reviews: [], comments: [local] }, OPEN_VIEW, 'el-graphael');

    expect(read.localReviews.reviews.map((review) => review.commitOid)).toStrictEqual([
      BEFORE_SYNC,
    ]);
    expect(read.content).toMatchObject({
      kind: 'read',
      reviewed: [{ oid: BEFORE_SYNC, content: { kind: 'id', id: BEFORE_PATCH } }],
    });
  });

  it('reads a local review of the head as of the pull request where the commit listing lacks the head', () => {
    const local = {
      id: 'IC_10',
      url: 'https://github.com/acme/widgets/pull/42#issuecomment-10',
      author: { __typename: 'Bot', login: 'el-graphael' },
      body: localReviewBody({
        reviewer: 'code-expert',
        commit: PUSHED,
        report: '**Verdict**: CHANGES REQUESTED',
      }),
      createdAt: '2026-07-21T12:10:00Z',
      lastEditedAt: null,
      editor: null,
      isMinimized: false,
    };
    const pushed = { ...OPEN_VIEW, headRefOid: PUSHED };
    const read = reading({ reviews: [], comments: [local] }, pushed, 'el-graphael');

    expect(read.localReviews.reviews.map((review) => review.commitOid)).toStrictEqual([PUSHED]);
    expect(read.localReviews.dropped).toStrictEqual([]);
  });

  it('reads no content for a pull request that is not open', () => {
    const merged = { ...OPEN_VIEW, state: 'MERGED' };
    expect(reading({ reviews: [review], comments: [] }, merged).content).toStrictEqual({
      kind: 'unread',
      reason: 'the pull request is not open',
    });
  });
});

describe('readPrStateReading — the rounds asked of each reviewer', () => {
  it('reads the rounds from the request events and from the `@codex review` comments', () => {
    const requests = [
      {
        __typename: 'ReviewRequestedEvent',
        createdAt: '2026-07-21T12:20:00Z',
        requestedReviewer: { __typename: 'Bot', login: COPILOT },
      },
      {
        __typename: 'ReviewRequestedEvent',
        createdAt: '2026-07-21T11:00:00Z',
        requestedReviewer: { __typename: 'User', login: 'a-person' },
      },
    ];
    const trigger = {
      id: 'IC_2',
      url: 'https://github.com/acme/widgets/pull/42#issuecomment-2',
      author: { __typename: 'Bot', login: 'el-graphael' },
      body: '@codex review',
      createdAt: '2026-07-21T12:30:00Z',
      lastEditedAt: null,
      editor: null,
      isMinimized: false,
    };
    const read = reading({ reviews: [], comments: [trigger], requests });
    expect(read.roundRequests).toHaveLength(3);
    expect(read.roundRequests).toEqual(
      expect.arrayContaining([
        { reviewer: COPILOT, at: '2026-07-21T12:20:00Z' },
        { reviewer: 'a-person', at: '2026-07-21T11:00:00Z', person: true },
        { reviewer: CODEX, at: '2026-07-21T12:30:00Z' },
      ]),
    );
    // A bot, a person and the connector are asked, so each is a reviewer the reading waits for.
    expect(read.expectedReviewers).toEqual([COPILOT, 'a-person', CODEX]);
  });

  it('reads no round from a ready-for-review event: the harvest refuses it', () => {
    const ready = [{ __typename: 'ReadyForReviewEvent', createdAt: '2026-07-21T11:40:00Z' }];
    expect(() => reading({ reviews: [], comments: [], requests: ready })).toThrow(
      /review requests harvest failed/,
    );
  });

  it('reads a pending code-owner request of the owner, with nothing else requested, as nothing requested', () => {
    const owner = { __typename: 'User', login: 'the-owner' };
    const read = reading(
      {
        reviews: [],
        comments: [],
        requests: [
          {
            __typename: 'ReviewRequestedEvent',
            createdAt: '2026-07-21T11:40:01Z',
            requestedReviewer: owner,
          },
        ],
        pending: [{ asCodeOwner: true, requestedReviewer: owner }],
      },
      { ...OPEN_VIEW, reviewRequests: [owner] },
    );
    expect(read.reviewRequests).toEqual([]);
    expect(read.roundRequests).toEqual([]);
    expect(read.expectedReviewers).toEqual([]);
  });

  it('fails the reading when the request events cannot be read, never reading no round', () => {
    const unreadable = [{ __typename: 'ReviewRequestedEvent', requestedReviewer: null }];
    expect(() => reading({ reviews: [], comments: [], requests: unreadable })).toThrow(
      /review requests harvest failed/,
    );
  });
});
