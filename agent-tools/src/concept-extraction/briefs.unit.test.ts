import { describe, expect, it } from 'vitest';

import { BRIEFS, renderAllKinds, renderBrief } from './briefs.js';

describe('BRIEFS', () => {
  it('has each kind once, and gives no two kinds one letter', () => {
    const kinds = BRIEFS.map(({ kind }) => kind);
    const letters = BRIEFS.map(({ letter }) => letter);
    expect(kinds).toStrictEqual([...new Set(kinds)]);
    expect(letters).toStrictEqual([...new Set(letters)]);
  });
});

describe('renderBrief', () => {
  it.each(BRIEFS)('writes the subject and the reader into the brief for $many', (brief) => {
    const text = renderBrief(brief, { subject: 'a ship’s log', reader: 'the next captain' });
    expect(text).toContain('a section of a ship’s log.');
    expect(text).toContain('for the next captain, who');
  });

  it.each(BRIEFS)('shows an example for $many that is a finding in the form asked for', (brief) => {
    const example: unknown = JSON.parse(brief.example.gives);
    expect(example).toHaveProperty('finding');
    expect(example).toHaveProperty('limit');
    expect(example).toHaveProperty('lead_in');
    expect(example).toHaveProperty('quotes');
    expect(brief.extra === undefined || brief.example.gives.includes(brief.extra[0])).toBe(true);
  });
});

describe('renderAllKinds', () => {
  const run = { subject: 'a ship’s log', reader: 'the next captain' };

  it.each(BRIEFS)('asks for $many by the same rules and examples as their own brief', (brief) => {
    const text = renderAllKinds(BRIEFS, run);
    for (const part of [brief.is, ...brief.rules, brief.example.gives, brief.nothing.text]) {
      expect(text).toContain(part);
    }
  });

  it('asks only for the kinds given', () => {
    const [duty, , harm] = BRIEFS;
    const text = renderAllKinds(
      [duty, harm].flatMap((brief) => brief ?? []),
      run,
    );
    expect(text).toContain('duties and harms');
    expect(text).not.toContain('procedure is');
  });
});
