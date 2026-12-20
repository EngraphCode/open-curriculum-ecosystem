import { describe, expect, it } from 'vitest';

import { withoutCodeOwnerRequests } from './code-owner-requests.js';
import type { RoundRequest } from './round-requests.js';

/**
 * GitHub keeps one pending request per reviewer, and it is the reviewer's
 * latest request event. When that pending request is a code owner's, the
 * latest event is GitHub's and holds nothing, unless it follows a removal
 * of the same reviewer: a seat that asks a code owner already asked removes
 * the request and requests again.
 */

const OWNER = 'the-owner';
const OWNERS = new Set([OWNER]);

function request(at: string, extra: Partial<RoundRequest> = {}): RoundRequest {
  return { reviewer: OWNER, at: `2026-08-06T08:${at}:00Z`, person: true, ...extra };
}

describe('withoutCodeOwnerRequests', () => {
  it('sets aside the automatic request of a code owner, and names it', () => {
    const read = withoutCodeOwnerRequests([request('01')], OWNERS);
    expect(read.rounds).toEqual([]);
    expect(read.setAside).toEqual([request('01')]);
  });

  it('keeps a request made after a removal of the same reviewer, even in the same second', () => {
    const read = withoutCodeOwnerRequests([request('05', { afterRemoval: true })], OWNERS);
    expect(read.rounds).toEqual([request('05', { afterRemoval: true })]);
    expect(read.setAside).toEqual([]);
  });

  it('sets aside only the latest event: an earlier request of the same reviewer stays a round', () => {
    const read = withoutCodeOwnerRequests([request('01'), request('20')], OWNERS);
    expect(read.rounds).toEqual([request('01')]);
    expect(read.setAside).toEqual([request('20')]);
  });

  it('keeps every request of a reviewer GitHub has no pending code-owner request of', () => {
    const read = withoutCodeOwnerRequests([request('01'), request('20')], new Set());
    expect(read.rounds).toEqual([request('01'), request('20')]);
    expect(read.setAside).toEqual([]);
  });

  it('sets aside only the code owner’s request, beside another reviewer’s round', () => {
    const read = withoutCodeOwnerRequests(
      [request('01'), { reviewer: 'a-bot', at: '2026-08-06T08:02:00Z' }],
      OWNERS,
    );
    expect(read.rounds).toEqual([{ reviewer: 'a-bot', at: '2026-08-06T08:02:00Z' }]);
    expect(read.setAside).toEqual([request('01')]);
  });
});
