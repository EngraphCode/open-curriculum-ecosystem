import { describe, expect, it } from 'vitest';

import { textHasher } from './content-fixture.js';
import type { GhCommandExecutor } from './gh.js';
import { computeReviewerLegs } from './reviewer-legs.js';
import { readPrStateReading } from './state-gh.js';
import { graphqlPayload, HEAD, viewPayload } from './test-helpers/state-gh-payloads.js';

/**
 * A Copilot review posted in the same second its check completes: the
 * reading that sees the check completed must also see the review, or the
 * round reads ended with nothing bound to the tip. The fake gh models a pull
 * request whose Copilot check completes, and whose review lands, between the
 * first view read and the second: every read after the first view sees both.
 * No real gh.
 */

const COPILOT = 'copilot-pull-request-reviewer';
const REQUESTED_AT = '2026-07-21T12:11:41Z';
const COMPLETED_AT = '2026-07-21T12:15:36Z';

function connection(name: string, nodes: readonly unknown[]): string {
  return JSON.stringify([
    {
      data: { viewer: { login: 'the-owner' }, repository: { pullRequest: { [name]: { nodes } } } },
    },
  ]);
}

function copilotCheck(done: boolean): unknown {
  return {
    __typename: 'CheckRun',
    name: COPILOT,
    workflowName: 'Copilot',
    status: done ? 'COMPLETED' : 'IN_PROGRESS',
    conclusion: done ? 'SUCCESS' : null,
    completedAt: done ? COMPLETED_AT : null,
  };
}

function view(done: boolean): string {
  return viewPayload(HEAD, {
    reviewRequests: [],
    statusCheckRollup: [
      {
        __typename: 'CheckRun',
        name: 'secret-scan',
        status: 'COMPLETED',
        conclusion: 'SUCCESS',
        completedAt: '2026-07-21T10:33:35Z',
      },
      copilotCheck(done),
    ],
  });
}

const REQUESTED = connection('timelineItems', [
  {
    __typename: 'ReviewRequestedEvent',
    createdAt: REQUESTED_AT,
    requestedReviewer: { __typename: 'Bot', login: 'Copilot' },
  },
]);

const REVIEWED = connection('reviews', [
  {
    id: 'PRR_1',
    author: { __typename: 'Bot', login: COPILOT },
    authorAssociation: 'NONE',
    comments: { nodes: [] },
    state: 'COMMENTED',
    body: 'Reviewed 2 of 2 files.',
    submittedAt: COMPLETED_AT,
    commit: { oid: HEAD },
  },
]);

/** The harvest a query reads once the check has completed and the review landed, or before. */
function harvest(query: string, done: boolean): string {
  if (query.includes('timelineItems(')) {
    return REQUESTED;
  }
  if (query.includes('reviews(')) {
    return done ? REVIEWED : connection('reviews', []);
  }
  return graphqlPayload(query);
}

function completingExecutor(): GhCommandExecutor {
  let viewsRead = 0;
  return (_file, args) => {
    const query = args.find((arg) => arg.startsWith('query='));
    if (args[0] === 'pr') {
      viewsRead += 1;
      return view(viewsRead > 1);
    }
    if (args[0] === 'api' && query !== undefined) {
      return harvest(query, viewsRead > 1);
    }
    if (args[0] === 'agent-task') {
      return '[]';
    }
    throw new Error(`unexpected gh argv: ${args.join(' ')}`);
  };
}

describe('readPrStateReading — a review and its check completing together', () => {
  it('reads the leg SATISFIED when Copilot’s check completes and its review binds the tip in the same second', () => {
    const reading = readPrStateReading({
      target: { number: 461 },
      patchIdOf: textHasher,
      execFileSync: completingExecutor(),
      localReviewAccount: null,
    });
    const legs = computeReviewerLegs({
      headRefOid: reading.headRefOid,
      content: reading.content,
      expectedReviewers: reading.expectedReviewers,
      reviews: reading.reviews,
      reviewRequests: reading.reviewRequests,
      roundRequests: reading.roundRequests,
      namedChecks: reading.namedChecks,
      notices: reading.completionComments.notices,
      viewer: reading.viewer,
    });
    expect(legs.map((leg) => `${leg.reviewer}:${leg.state}`)).toEqual([`${COPILOT}:SATISFIED`]);
  });
});
