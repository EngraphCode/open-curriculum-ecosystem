import { describe, expect, it } from 'vitest';

import { decideRetirement, type RetireDecision, type RetireReadings } from './retire-decision.js';
import type { PullRequestReadings, TipState } from './retire-proof.js';
import { noPullRequests } from './test-helpers/retire-pull-requests-double.js';

/**
 * The retire decision: readings in, a refusal, "nothing to retire" or a
 * delete plan out. The rows below enumerate every combination of the three
 * names a branch can have that the rule decides (each tip absent, merged or
 * off the default), as literal rows, so the test carries no second
 * statement of the rule.
 */

const BASE = { name: 'main', sha: '0'.repeat(39) + '1' };
/** A branch that no pull request names. */
const NO_PULLS: PullRequestReadings = noPullRequests(BASE);
type TipName = 'local' | 'tracking' | 'remote';
type TipCase = 'absent' | 'merged' | 'unmerged';

const shaFor = (tip: TipName): string =>
  ({ local: 'a', tracking: 'b', remote: 'c' })[tip].repeat(40);

function tipState(tip: TipName, state: TipCase): TipState | undefined {
  return state === 'absent' ? undefined : { sha: shaFor(tip), onBase: state === 'merged' };
}

function readingsFor(states: Readonly<Record<TipName, TipCase>>): RetireReadings {
  return {
    branch: 'feat/x',
    base: BASE,
    local: tipState('local', states.local),
    tracking: tipState('tracking', states.tracking),
    remote: tipState('remote', states.remote),
    inUseBy: [],
    caseCollisions: [],
    symbolic: [],
  };
}

type TipStates = Readonly<Record<TipName, TipCase>>;

/** A refusal's reason; any other decision reads as a reason no assertion expects. */
const reasonOf = (decision: RetireDecision): string =>
  decision.kind === 'refused' ? decision.reason : `(not refused: ${decision.kind})`;

/** The twelve combinations with exactly one tip off the default, each with that tip's sha: the one the refusal names. */
const REFUSING: readonly { states: TipStates; sha: string }[] = [
  { states: { local: 'unmerged', tracking: 'absent', remote: 'absent' }, sha: shaFor('local') },
  { states: { local: 'unmerged', tracking: 'absent', remote: 'merged' }, sha: shaFor('local') },
  { states: { local: 'unmerged', tracking: 'merged', remote: 'absent' }, sha: shaFor('local') },
  { states: { local: 'unmerged', tracking: 'merged', remote: 'merged' }, sha: shaFor('local') },
  { states: { local: 'absent', tracking: 'unmerged', remote: 'absent' }, sha: shaFor('tracking') },
  { states: { local: 'absent', tracking: 'unmerged', remote: 'merged' }, sha: shaFor('tracking') },
  { states: { local: 'merged', tracking: 'unmerged', remote: 'absent' }, sha: shaFor('tracking') },
  { states: { local: 'merged', tracking: 'unmerged', remote: 'merged' }, sha: shaFor('tracking') },
  { states: { local: 'absent', tracking: 'absent', remote: 'unmerged' }, sha: shaFor('remote') },
  { states: { local: 'absent', tracking: 'merged', remote: 'unmerged' }, sha: shaFor('remote') },
  { states: { local: 'merged', tracking: 'absent', remote: 'unmerged' }, sha: shaFor('remote') },
  { states: { local: 'merged', tracking: 'merged', remote: 'unmerged' }, sha: shaFor('remote') },
];

const LOCAL = { expectedSha: shaFor('local') };
const TRACKING = { expectedSha: shaFor('tracking') };
const REMOTE = { expectedSha: shaFor('remote') };

/** The seven combinations with at least one name and every tip on the default, each with the plan it must produce. */
const PLANNING: readonly {
  states: TipStates;
  plan: Readonly<Record<TipName, { expectedSha: string } | undefined>>;
}[] = [
  {
    states: { local: 'merged', tracking: 'absent', remote: 'absent' },
    plan: { local: LOCAL, tracking: undefined, remote: undefined },
  },
  {
    states: { local: 'absent', tracking: 'merged', remote: 'absent' },
    plan: { local: undefined, tracking: TRACKING, remote: undefined },
  },
  {
    states: { local: 'absent', tracking: 'absent', remote: 'merged' },
    plan: { local: undefined, tracking: undefined, remote: REMOTE },
  },
  {
    states: { local: 'merged', tracking: 'merged', remote: 'absent' },
    plan: { local: LOCAL, tracking: TRACKING, remote: undefined },
  },
  {
    states: { local: 'merged', tracking: 'absent', remote: 'merged' },
    plan: { local: LOCAL, tracking: undefined, remote: REMOTE },
  },
  {
    states: { local: 'absent', tracking: 'merged', remote: 'merged' },
    plan: { local: undefined, tracking: TRACKING, remote: REMOTE },
  },
  {
    states: { local: 'merged', tracking: 'merged', remote: 'merged' },
    plan: { local: LOCAL, tracking: TRACKING, remote: REMOTE },
  },
];

describe('decideRetirement over every combination of the three names', () => {
  it.each(REFUSING)(
    'refuses when a tip is off the default, naming it: $states',
    ({ states, sha }) => {
      expect(reasonOf(decideRetirement(readingsFor(states), NO_PULLS))).toMatch(
        new RegExp(`${sha}.*main@${BASE.sha}`, 'u'),
      );
    },
  );

  it('names the local branch first when every tip is off the default', () => {
    const states = { local: 'unmerged', tracking: 'unmerged', remote: 'unmerged' } as const;

    expect(reasonOf(decideRetirement(readingsFor(states), NO_PULLS))).toContain(shaFor('local'));
  });

  it.each(PLANNING)(
    'plans exactly the present names at the shas read: $states',
    ({ states, plan }) => {
      expect(decideRetirement(readingsFor(states), NO_PULLS)).toMatchObject({ kind: 'plan', plan });
    },
  );

  it('reports nothing to retire when the branch has no name anywhere', () => {
    expect(
      decideRetirement(
        readingsFor({ local: 'absent', tracking: 'absent', remote: 'absent' }),
        NO_PULLS,
      ),
    ).toEqual({ kind: 'absent' });
  });

  it('plans the refs by their exact full names', () => {
    const decision = decideRetirement(
      readingsFor({ local: 'merged', tracking: 'merged', remote: 'merged' }),
      NO_PULLS,
    );

    expect(decision).toMatchObject({
      kind: 'plan',
      plan: {
        local: { ref: 'refs/heads/feat/x' },
        tracking: { ref: 'refs/remotes/origin/feat/x' },
        remote: { ref: 'refs/heads/feat/x' },
      },
    });
  });
});

describe('decideRetirement refusals decided before the tips', () => {
  const merged = readingsFor({ local: 'merged', tracking: 'merged', remote: 'merged' });

  it.each(['main', 'Main', 'MAIN'])('refuses the default branch in any case: %s', (branch) => {
    expect(decideRetirement({ ...merged, branch }, NO_PULLS)).toMatchObject({ kind: 'refused' });
  });

  it('reads the default branch from the remote, not from a fixed name', () => {
    const engraph = { ...merged, base: { name: 'engraph', sha: BASE.sha } };

    const pulls = { ...NO_PULLS, defaultBranch: { name: 'engraph', sha: BASE.sha } };

    expect(decideRetirement({ ...engraph, branch: 'Engraph' }, pulls).kind).toBe('refused');
    expect(decideRetirement({ ...engraph, branch: 'main' }, pulls).kind).toBe('plan');
  });

  it.each([
    { field: 'symbolic', value: 'refs/heads/feat/x' },
    { field: 'caseCollisions', value: 'refs/heads/Feat/X' },
    { field: 'inUseBy', value: 'lane-wt-x' },
  ] as const)('refuses on $field, naming $value', ({ field, value }) => {
    expect(reasonOf(decideRetirement({ ...merged, [field]: [value] }, NO_PULLS))).toContain(value);
  });

  it('refuses a symbolic name with every tip absent (a dangling symbolic ref), never "nothing to retire"', () => {
    const dangling = {
      ...readingsFor({ local: 'absent', tracking: 'absent', remote: 'absent' }),
      symbolic: ['refs/heads/feat/x'],
    };

    expect(reasonOf(decideRetirement(dangling, NO_PULLS))).toContain('refs/heads/feat/x');
  });
});
