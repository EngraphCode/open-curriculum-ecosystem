/*
 * Unit-class: the system under test is the pure validator
 * (local-state-lessons.ts) — the data file's text in (undefined when the
 * file is absent), findings out. Fixtures live here, never the real file.
 */
import { describe, expect, it } from 'vitest';

import { validateLocalStateLessons } from './local-state-lessons.js';

const observation = {
  id: 'LSL-0001',
  statement: 'A worktree cut from the principal HEAD ships coordination commits in its PR.',
  kind: 'pattern',
  evidence: [
    {
      checkout: 'seat',
      locator: '.agent/state/example.json#/entries/3',
      observed_at: '2026-12-01T10:00:00Z',
      paraphrase: 'The lane PR carried commits from the coordination branch.',
    },
  ],
  basis: 'observation',
  home_today: { status: 'unhomed' },
  destination_class: 'practice',
};

const recurrence = {
  ...observation,
  id: 'LSL-0002',
  basis: 'recurrence',
  home_today: { status: 'recurred-despite-home', paths: ['.agent/rules/worktree-hygiene.md'] },
  evidence: [
    {
      checkout: 'earlier',
      locator: '.agent/state/example.json#/entries/3',
      observed_at: '2026-12-01T10:00:00Z',
      quote: 'cut from HEAD again',
    },
    { ...observation.evidence[0], locator: '.agent/state/other.json#/entries/9' },
  ],
};

function check(value: unknown): readonly string[] {
  return validateLocalStateLessons(JSON.stringify(value));
}

describe('validateLocalStateLessons', () => {
  it('accepts well-formed lessons', () => {
    expect(check([observation, recurrence])).toEqual([]);
  });

  it('refuses an absent file and an empty one', () => {
    expect(validateLocalStateLessons(undefined)).toEqual([expect.stringContaining('absent')]);
    expect(validateLocalStateLessons('')).toEqual([expect.stringContaining('JSON')]);
    expect(check([])).not.toEqual([]);
  });

  it('refuses an unknown key at any depth', () => {
    expect(check([{ ...observation, extra: 1 }])).not.toEqual([]);
    expect(
      check([{ ...observation, evidence: [{ ...observation.evidence[0], extra: 1 }] }]),
    ).not.toEqual([]);
  });

  it('refuses a statement outside 40..2000 characters and an unknown kind', () => {
    expect(check([{ ...observation, statement: 'too short' }])).not.toEqual([]);
    expect(check([{ ...observation, statement: 'x'.repeat(2001) }])).not.toEqual([]);
    expect(check([{ ...observation, kind: 'workspace-gotcha' }])).not.toEqual([]);
  });

  it('requires exactly one of quote or paraphrase, and a quote of at most 400 characters', () => {
    const [evidence] = observation.evidence;
    const both = { ...evidence, quote: 'said so' };
    const neither = { checkout: 'seat', locator: 'a.json', observed_at: '2026-12-01T10:00:00Z' };
    const longQuote = { ...neither, quote: 'q'.repeat(401) };
    for (const bad of [both, neither, longQuote]) {
      expect(check([{ ...observation, evidence: [bad] }])).not.toEqual([]);
    }
  });

  it('requires paths and a gap for a partial home', () => {
    expect(
      check([{ ...observation, home_today: { status: 'partial', paths: ['a.md'] } }]),
    ).not.toEqual([]);
    expect(
      check([
        { ...observation, home_today: { status: 'partial', paths: ['a.md'], gap: 'misses X' } },
      ]),
    ).toEqual([]);
  });

  it('refuses a duplicate id', () => {
    expect(check([observation, observation])).toEqual([expect.stringContaining('LSL-0001')]);
  });

  it('holds an observation to one piece of evidence', () => {
    expect(check([{ ...recurrence, basis: 'observation' }])).not.toEqual([]);
  });

  it('holds a recurrence to two distinct locators', () => {
    const sameLocator = recurrence.evidence.map((item) => ({ ...item, locator: 'one.json' }));
    expect(check([{ ...recurrence, evidence: sameLocator }])).toEqual([
      expect.stringContaining('LSL-0002'),
    ]);
  });

  it('refuses an email address or a claude address in any string', () => {
    const email = ['someone', 'example.org'].join('@');
    const claudeAddress = ['https://claude', 'ai/chat/1'].join('.');
    expect(
      check([{ ...observation, home_today: { status: 'partial', paths: [email], gap: 'g' } }]),
    ).toEqual([expect.stringContaining('email')]);
    expect(
      check([
        { ...observation, evidence: [{ ...observation.evidence[0], locator: claudeAddress }] },
      ]),
    ).toEqual([expect.stringContaining('claude')]);
  });
});
