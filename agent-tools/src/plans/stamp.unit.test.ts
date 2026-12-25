/** Proves what is written into a plan's text, and what is left as it is. */

import { describe, expect, it } from 'vitest';

import { stamp } from './stamp.js';

const mint = {
  now: Date.parse('2026-01-02T09:00:00Z'),
  digits: (count: number) => '0'.repeat(count),
};

const PLAN = `---
id: new
type: WorkPlan
title: One
criteria:
  - id: new
    text: It is so
---

# One
`;

const lineOf = (text: string, key: string): string | undefined =>
  new RegExp(`^ *${key}: (.*)$`, 'mu').exec(text)?.[1];

describe('a stamp', () => {
  it('puts an id in the place of each new one, and adds the version', () => {
    const stamped = stamp(PLAN, mint);

    expect(stamped).not.toContain('new');
    expect(stamped.split('\n').slice(1, 4)).toStrictEqual([
      expect.stringMatching(/^id: [0-9a-f-]{36}$/u),
      expect.stringMatching(/^version: [0-9a-f-]{36}$/u),
      'type: WorkPlan',
    ]);
  });

  it('leaves a text alone that has its version, and gives a changed text another', () => {
    const stamped = stamp(PLAN, mint);
    const changed = stamp(stamped.replace('It is so', 'It is not so'), mint);

    expect(stamp(stamped, mint)).toBe(stamped);
    expect(lineOf(changed, 'version')).not.toBe(lineOf(stamped, 'version'));
    expect(lineOf(changed, 'id')).toBe(lineOf(stamped, 'id'));
  });

  it('fills an empty version', () => {
    expect(stamp(PLAN.replace('type:', 'version:\ntype:'), mint)).toMatch(
      /^version: [0-9a-f-]{36}$/mu,
    );
  });

  it('gives a job card its version for its id', () => {
    const card = stamp(PLAN.replace('WorkPlan', 'JobCard'), mint);
    const changed = stamp(card.replace('It is so', 'It is not so'), mint);

    expect(lineOf(card, 'id')).toBe(lineOf(card, 'version'));
    expect(lineOf(changed, 'id')).toBe(lineOf(changed, 'version'));
    expect(lineOf(changed, 'id')).not.toBe(lineOf(card, 'id'));
  });

  it('writes what is agreed where the author asks, and changes no agreement that is there', () => {
    const agreed = 'agreed:\n  id: new\n  version: new\n  at: 2026-01-01T09:00:00Z\n';
    const text = stamp(PLAN.replace('criteria:', `${agreed}criteria:`), mint);
    const [, yes] = /agreed:\n.*\n( {2}version: .*)\n/u.exec(text) ?? [];

    expect(yes).toMatch(/^ {2}version: [0-9a-f-]{36}$/u);
    expect(stamp(text.replace('It is so', 'It is not so'), mint)).toContain(`${yes ?? 'none'}\n`);
  });

  it('leaves a text with no front matter as it is', () => {
    expect(stamp('# One\n', mint)).toBe('# One\n');
  });
});
