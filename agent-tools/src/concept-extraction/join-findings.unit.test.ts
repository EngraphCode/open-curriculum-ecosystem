import { describe, expect, it } from 'vitest';

import { joinFindings, type ScannedFinding } from './join-findings.js';

const text = [
  'Sweep the floor each night, unless it is wet. Lock the',
  'door when you go.',
  '',
  'Feed the cat.',
  'Turn off the light.',
].join('\n');

const sections = [
  { id: 's1', set: 1 as const, ranges: [{ first: 1, last: 3 }] },
  { id: 's2', set: 1 as const, ranges: [{ first: 4, last: 5 }] },
  { id: 's3', set: 2 as const, ranges: [{ first: 2, last: 4 }] },
  {
    id: 's4',
    set: 2 as const,
    ranges: [
      { first: 5, last: 5 },
      { first: 1, last: 1 },
    ],
  },
];

const finding = (section: string, quote: string, more: Partial<ScannedFinding> = {}) => ({
  section,
  kind: 'duty',
  finding: quote,
  limit: 'none stated',
  leadIn: 'none',
  quotes: [quote],
  ...more,
});

const join = (...findings: ScannedFinding[]) => joinFindings({ text, sections, findings });

describe('joinFindings', () => {
  it('makes one finding of the same quotation in both sets, seen by two', () => {
    const joined = join(finding('s2', 'Feed the cat.'), finding('s3', 'feed the cat'));
    expect(joined).toHaveLength(1);
    expect(joined[0]).toMatchObject({ seenBy: ['s2', 's3'], couldSee: 2, firstLine: 4 });
  });

  it('keeps both wordings, the one that states a limit first', () => {
    const joined = join(
      finding('s1', 'Sweep the floor each night', { finding: 'Sweep nightly.' }),
      finding('s4', 'sweep the floor each night.', { limit: 'unless it is wet' }),
    );
    expect(joined).toHaveLength(1);
    expect(joined[0]).toMatchObject({ limit: 'unless it is wet', seenBy: ['s1', 's4'] });
    expect(joined[0]?.alsoSaid?.finding).toBe('Sweep nightly.');
  });

  it('leaves quotations that only overlap as two, each a possible match of the other', () => {
    const joined = join(
      finding('s1', 'Sweep the floor each night'),
      finding('s4', 'Sweep the floor each night, unless it is wet.', { kind: 'exclusion' }),
    );
    expect(joined.map((each) => each.overlaps)).toStrictEqual([[1], [0]]);
  });

  it('keeps two sentences apart that only share a line', () => {
    const joined = join(
      finding('s1', 'Lock the door when you go.'),
      finding('s4', 'Sweep the floor each night, unless it is wet.'),
    );
    expect(joined.map((each) => each.seenBy)).toStrictEqual([['s4'], ['s1']]);
  });

  it('keeps apart two findings of one section, and findings of two kinds', () => {
    expect(join(finding('s2', 'Feed the cat.'), finding('s2', 'Feed the cat.'))).toHaveLength(2);
    expect(
      join(finding('s2', 'Feed the cat.'), finding('s3', 'Feed the cat.', { kind: 'fact' })),
    ).toHaveLength(2);
  });

  it('leaves apart the same short sentence from two places, and quotations with no words', () => {
    const recurring = ['Never without asking.', '', 'Between.', '', 'Never without asking.'].join(
      '\n',
    );
    const halves = [
      { id: 's1', set: 1 as const, ranges: [{ first: 1, last: 2 }] },
      { id: 's3', set: 2 as const, ranges: [{ first: 4, last: 5 }] },
    ];
    const seen = (...quotes: string[]): number =>
      joinFindings({
        text: recurring,
        sections: halves,
        findings: [finding('s1', quotes[0] ?? ''), finding('s3', quotes[1] ?? '')],
      }).length;
    expect(seen('Never without asking.', 'Never without asking.')).toBe(2);
    expect(seen('', '**')).toBe(2);
    expect(seen('Paint it blue.', 'paint it blue')).toBe(1);
  });

  it('says where a quotation was altered or is missing, and loses no finding', () => {
    const joined = join(
      finding('s2', 'Turn off the lamp.'),
      finding('s2', 'Paint the ceiling blue today.'),
    );
    expect(joined.map((each) => each.quotation)).toStrictEqual(['altered', 'missing']);
    expect(joined[0]?.differs).toStrictEqual(['lamp']);
  });
});
