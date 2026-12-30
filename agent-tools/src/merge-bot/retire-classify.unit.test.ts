import { assert, describe, expect, it } from 'vitest';

import {
  classifyCasOutcome,
  classifyRemoteReadback,
  classifyRemoteReread,
} from './retire-classify.js';
import { decideRetirement, type PlannedDelete } from './retire-decision.js';
import { baseMismatch } from './retire-proof.js';
import { noPullRequests } from './test-helpers/retire-pull-requests-double.js';

/** What a ref or a default branch read again means, against the plan the decision made. */

const BASE = { name: 'main', sha: '0'.repeat(39) + '1' };

/** The plan for a branch present only on the remote. */
function remoteOnly(): PlannedDelete {
  const planned = decideRetirement(
    {
      branch: 'feat/x',
      base: BASE,
      local: undefined,
      tracking: undefined,
      remote: { sha: 'c'.repeat(40), onBase: true },
      inUseBy: [],
      caseCollisions: [],
      symbolic: [],
    },
    noPullRequests(BASE),
  );
  assert(
    planned.kind === 'plan' && planned.plan.remote !== undefined,
    'the decision planned a remote delete',
  );
  return planned.plan.remote;
}

describe('classifyRemoteReread', () => {
  it('reads the proven sha as same, a missing ref as absent, and any other sha as moved', () => {
    const remote = remoteOnly();

    expect(classifyRemoteReread(remote, { kind: 'present', sha: remote.expectedSha })).toBe('same');
    expect(classifyRemoteReread(remote, { kind: 'absent' })).toBe('absent');
    expect(classifyRemoteReread(remote, { kind: 'present', sha: 'd'.repeat(40) })).toBe('moved');
  });
});

describe('classifyRemoteReadback', () => {
  const target = remoteOnly();
  const other = 'd'.repeat(40);
  const moved = { kind: 'present', sha: other } as const;
  const unchanged = { kind: 'present', sha: target.expectedSha } as const;

  it.each([
    { accepted: true, readback: { kind: 'absent' } as const, outcome: { kind: 'deleted' } },
    { accepted: false, readback: { kind: 'absent' } as const, outcome: { kind: 'absent' } },
    { accepted: true, readback: unchanged, outcome: { kind: 'unchanged' } },
    { accepted: false, readback: unchanged, outcome: { kind: 'unchanged' } },
    { accepted: true, readback: moved, outcome: { kind: 'replaced', sha: other } },
    { accepted: false, readback: moved, outcome: { kind: 'moved', sha: other } },
  ])(
    'reads $readback.kind after accepted=$accepted as $outcome.kind',
    ({ accepted, readback, outcome }) => {
      expect(classifyRemoteReadback(target, accepted, readback)).toEqual(outcome);
    },
  );
});

describe('baseMismatch', () => {
  it('finds none when the identity repository reads the proven default name and tip', () => {
    expect(baseMismatch(BASE, BASE)).toBeUndefined();
  });

  it.each([
    { read: { name: 'trunk', sha: BASE.sha }, seen: `trunk@${BASE.sha}` },
    { read: { name: 'main', sha: 'e'.repeat(40) }, seen: `main@${'e'.repeat(40)}` },
    { read: undefined, seen: 'no default branch' },
    { read: { name: 'tr\u202Eunk', sha: BASE.sha }, seen: `trunk@${BASE.sha}` },
  ])(
    'names what the identity repository read, $seen, against the proven default',
    ({ read, seen }) => {
      const mismatch = baseMismatch(BASE, read);

      expect(mismatch).toContain(seen);
      expect(mismatch).toContain(`main@${BASE.sha}`);
    },
  );
});

describe('classifyCasOutcome', () => {
  const target = remoteOnly();
  const failed = { exitedClean: false, detail: 'cannot lock ref' };

  it('reads a clean exit as deleted, whatever the re-read', () => {
    expect(
      classifyCasOutcome(target, { exitedClean: true, rereadSha: undefined, detail: '' }),
    ).toEqual({ kind: 'deleted' });
  });

  it('reads a failed compare-and-swap by the ref it left: gone is absent, moved is kept at its sha', () => {
    expect(classifyCasOutcome(target, { ...failed, rereadSha: undefined })).toEqual({
      kind: 'absent',
    });
    expect(classifyCasOutcome(target, { ...failed, rereadSha: 'e'.repeat(40) })).toEqual({
      kind: 'kept',
      sha: 'e'.repeat(40),
    });
  });

  it("reads a failure that left the ref at its proven sha as unchanged, with git's words", () => {
    expect(classifyCasOutcome(target, { ...failed, rereadSha: target.expectedSha })).toEqual({
      kind: 'unchanged',
      detail: 'cannot lock ref',
    });
  });
});
