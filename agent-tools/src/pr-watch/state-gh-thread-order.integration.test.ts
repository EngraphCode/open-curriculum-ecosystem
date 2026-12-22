import { describe, expect, it } from 'vitest';

import { textHasher } from './content-fixture.js';
import type { GhCommandExecutor } from './gh.js';
import { localReviewBody } from './local-review-format.js';
import { readPrStateReading } from './state-gh.js';
import { computePrVerdict } from './states.js';
import { graphqlPayload, HEAD, viewPayload } from './test-helpers/state-gh-payloads.js';

/**
 * A bot's comment on a line that lands while the pull request is being read:
 * its review and its open thread appear together, between the read of the
 * one and the read of the other. A local review binds the head, so nothing
 * but that comment can hold the merge. No real gh.
 */

const BOT = 'acme-bot';

function connection(name: string, value: object): string {
  return JSON.stringify([
    {
      data: { viewer: { login: 'the-owner' }, repository: { pullRequest: { [name]: value } } },
    },
  ]);
}

const LOCALLY_REVIEWED = connection('comments', {
  nodes: [
    {
      id: 'IC_local',
      url: 'https://github.com/acme/widgets/pull/461#issuecomment-1',
      author: { __typename: 'Bot', login: BOT },
      body: localReviewBody({
        reviewer: 'code-expert',
        commit: HEAD,
        report: '**Verdict**: APPROVED',
      }),
      createdAt: '2026-07-21T12:00:00Z',
      lastEditedAt: null,
      editor: null,
      isMinimized: false,
    },
  ],
});

const SCANNER_REVIEW = {
  id: 'PRR_scan',
  author: { __typename: 'Bot', login: 'a-code-scanner' },
  authorAssociation: 'NONE',
  comments: { nodes: [{ replyTo: null }] },
  state: 'COMMENTED',
  body: '',
  submittedAt: '2026-07-21T12:01:00Z',
  commit: { oid: HEAD },
};

const reviewsWith = (nodes: readonly unknown[]): string => connection('reviews', { nodes });
const threadsWith = (nodes: readonly unknown[]): string =>
  connection('reviewThreads', { totalCount: nodes.length, nodes });

/** GitHub, where the comment lands as soon as either its reviews or its threads have been read. */
function commentLandsBetweenTheReads(): GhCommandExecutor {
  let landed = false;
  const beforeLanding = (before: string, after: string): string => {
    const answer = landed ? after : before;
    landed = true;
    return answer;
  };
  return (_file, args) => {
    const query = args.find((arg) => arg.startsWith('query=')) ?? '';
    if (args[0] === 'pr') {
      return viewPayload(HEAD, { reviewRequests: [] });
    }
    if (args[0] === 'agent-task') {
      return '[]';
    }
    if (query.includes('reviews(')) {
      return beforeLanding(reviewsWith([]), reviewsWith([SCANNER_REVIEW]));
    }
    if (query.includes('reviewThreads')) {
      return beforeLanding(threadsWith([]), threadsWith([{ isResolved: false }]));
    }
    return query.includes('comments(') ? LOCALLY_REVIEWED : graphqlPayload(query);
  };
}

describe('readPrStateReading — a bot’s comment landing during the read', () => {
  it('holds the merge on the comment’s open thread, though a local review binds the head', () => {
    const reading = readPrStateReading({
      target: { number: 461 },
      patchIdOf: textHasher,
      execFileSync: commentLandsBetweenTheReads(),
      localReviewAccount: BOT,
    });

    expect(reading.localReviews.reviews).toHaveLength(1);
    expect(computePrVerdict(reading).state).toBe('THREADS-OPEN');
  });
});
