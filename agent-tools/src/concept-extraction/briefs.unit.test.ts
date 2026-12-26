import { describe, expect, it } from 'vitest';

import { BRIEFS, renderBrief } from './briefs.js';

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
