import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { StandingKind } from './schedule.js';
import type { Tally } from './standing.js';
import { countFile, countMessage, type StandingCount } from './standing-words.js';

const KEPT = ok('kept/standing.md');

function tally(kind: StandingKind, names: readonly string[], ...notCounted: string[]): Tally {
  return { repository: 'someone/tools', kind, items: names.map((name) => ({ name })), notCounted };
}

function counted(tallies: readonly Tally[], coordinators = 1): StandingCount {
  return { tallies, coordinators, clones: 3, idleForMs: 120 * 60_000 };
}

function many(kind: StandingKind): Tally {
  const names = Array.from(
    { length: 300 },
    (_, index) => `${kind}-${String(index)}-${'n'.repeat(20)}`,
  );
  return tally(kind, names, ...names.map((name) => `${name}: ${'why '.repeat(20)}`));
}

describe('the message of a count', () => {
  it('gives the total of a kind over all repositories, and says that it is over the limit', () => {
    const message = countMessage(
      counted([tally('unpushed', ['one']), tally('unpushed', ['two']), tally('idle', ['/w/a'])]),
      KEPT,
    );
    expect(message).toMatch(/^- Unpushed branches .*: 2$/mu);
    expect(message).toMatch(/^Over the limit of 1: Unpushed branches/mu);
    expect(message).not.toMatch(/^Over the limit of 1: Idle/mu);
  });

  it('says over how many clones it counted, and that a repository with none here is not in it', () => {
    const message = countMessage(counted([]), KEPT);
    expect(message).toMatch(/3 clones.*not cloned here is not in it/u);
  });

  it('sets the limit at one for each Coordinator', () => {
    const tallies = [tally('unpushed', ['one', 'two'])];
    expect(countMessage(counted(tallies, 2), KEPT)).not.toContain('Over the limit');
  });

  it('never gives what could not be counted as nought', () => {
    const message = countMessage(
      counted([tally('unpushed', [], 'someone/tools: no network'), tally('idle', [])]),
      KEPT,
    );
    expect(message).toMatch(/^- Unpushed branches .*: not known/mu);
    expect(message).toMatch(/^- Idle worktrees .*: 0$/mu);
    expect(message).toContain('someone/tools: no network');
  });

  it('gives a total of which a part could not be counted as the least that there is', () => {
    const tallies = [tally('unpushed', ['one', 'two']), tally('unpushed', [], 'no network')];
    expect(countMessage(counted(tallies), KEPT)).toMatch(/^- Unpushed branches .*: at least 2$/mu);
  });

  it('stays short however much there is, with names of every kind, and says how many are left out', () => {
    const kinds: readonly StandingKind[] = ['unpushed', 'unproposed', 'idle', 'pull-requests'];
    const message = countMessage(counted(kinds.map(many)), err('no space left '.repeat(100)));
    expect(message.length).toBeLessThanOrEqual(2_500);
    for (const kind of kinds) {
      expect(message).toMatch(new RegExp(String.raw`: ${kind}-0-.*and \d+ more`, 'u'));
    }
  });

  it('says where every name is, or why that file could not be written', () => {
    expect(countMessage(counted([]), KEPT)).toContain('kept/standing.md');
    expect(countMessage(counted([]), err('no space left'))).toContain('no space left');
  });

  it('takes the characters out of a name that could begin a line or turn one round', () => {
    const message = countMessage(counted([tally('idle', ['/w/a\n\u001B[1mb\u202E'])]), KEPT);
    expect(message).toContain('/w/a[1mb');
  });
});

describe('the file of a count', () => {
  it('holds every name and every reason', () => {
    const file = countFile(counted([many('idle')]), new Date(0));
    expect(file.match(/^- idle-/gmu)).toHaveLength(300);
    expect(file.match(/^- Idle worktrees, idle-/gmu)).toHaveLength(300);
  });
});
