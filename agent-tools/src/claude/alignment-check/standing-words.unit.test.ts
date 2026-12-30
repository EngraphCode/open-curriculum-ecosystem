import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { StandingKind, Tally } from './standing.js';
import { countFile, countMessage, type StandingCount } from './standing-words.js';

const KEPT = ok('kept/standing.md');

function tally(kind: StandingKind, names: readonly string[], ...notCounted: string[]): Tally {
  return { repository: 'someone/tools', kind, items: names.map((name) => ({ name })), notCounted };
}

function counted(tallies: readonly Tally[]): StandingCount {
  return { tallies, clones: 3, idleForMs: 120 * 60_000 };
}

function many(kind: StandingKind): Tally {
  const names = Array.from(
    { length: 300 },
    (_, index) => `${kind}-${String(index)}-${'n'.repeat(20)}`,
  );
  return tally(kind, names, ...names.map((name) => `${name}: ${'why '.repeat(20)}`));
}

describe('the message of a count', () => {
  it('gives the total of a kind over all repositories', () => {
    const message = countMessage(
      counted([tally('unpushed', ['one']), tally('unpushed', ['two']), tally('idle', ['/w/a'])]),
      KEPT,
    );
    expect(message).toMatch(/^- Unpushed branches: 2$/mu);
  });

  it('never gives what could not be counted as nought', () => {
    const message = countMessage(
      counted([tally('unpushed', [], 'someone/tools: no network'), tally('idle', [])]),
      KEPT,
    );
    expect(message).toMatch(/^- Unpushed branches: not known/mu);
    expect(message).toMatch(/^- Idle worktrees: 0$/mu);
  });

  it('gives a total of which a part could not be counted as the least that there is', () => {
    const tallies = [tally('unpushed', ['one', 'two']), tally('unpushed', [], 'no network')];
    expect(countMessage(counted(tallies), KEPT)).toMatch(/^- Unpushed branches: at least 2$/mu);
  });

  it('gives numbers and no name', () => {
    expect(countMessage(counted([tally('idle', ['/w/a'])]), KEPT)).not.toContain('/w/a');
  });

  it('says where every name is, or why that file could not be written', () => {
    expect(countMessage(counted([]), KEPT)).toContain('kept/standing.md');
    expect(countMessage(counted([]), err('no space left'))).toContain('no space left');
  });
});

describe('the file of a count', () => {
  it('holds every name and every reason', () => {
    const file = countFile(counted([many('idle')]), new Date(0));
    expect(file.match(/^- idle-/gmu)).toHaveLength(300);
    expect(file.match(/^- Idle worktrees, idle-/gmu)).toHaveLength(300);
  });

  it('says over how many clones it counted, and that a repository with none here is not in it', () => {
    expect(countFile(counted([]), new Date(0))).toMatch(/3 clones.*not cloned here is not in it/u);
  });

  it('takes the characters out of a name that could begin a line or turn one round', () => {
    const file = countFile(counted([tally('idle', ['/w/a\n\u001B[1mb\u202E'])]), new Date(0));
    expect(file).toContain('- /w/a[1mb\n');
  });
});
