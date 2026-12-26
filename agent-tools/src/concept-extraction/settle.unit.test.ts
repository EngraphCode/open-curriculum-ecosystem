import { describe, expect, it } from 'vitest';

import type { NamedFinding } from './reading-files.js';
import { settle } from './settle.js';

const finding = (id: string): NamedFinding => ({
  id,
  text: 'floors',
  kind: 'duty',
  finding: `Finding ${id}.`,
  limit: 'none stated',
  leadIn: 'none',
  quotes: ['Sweep it.'],
  seenBy: ['s001'],
  couldSee: 1,
  quotation: 'found',
  differs: [],
  firstLine: 1,
  lastLine: 1,
  alsoSaid: null,
  mayMatch: [],
});

const settled = settle({
  findings: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8'].map(finding),
  files: ['r001', 'r002'],
  read: [
    {
      files: 'r001',
      doubts: [
        { ids: ['D3', 'D4', 'D5'], doubt: 'unclear by itself' },
        { ids: ['D6'], doubt: 'wrong kind' },
      ],
      same: [
        { ids: ['D1', 'D2'], closeness: 'same' },
        { ids: ['D7', 'D8'], closeness: 'near' },
      ],
    },
  ],
  judged: [
    {
      files: 'r001',
      concepts: [
        { ids: ['D1', 'D2'], verdict: 'one', words: 'Sweep, unless it is wet.' },
        { ids: ['D3', 'D4'], verdict: 'apart', words: '' },
      ],
      doubts: [
        { ids: ['D3'], verdict: 'mend', words: 'Mended words.' },
        { ids: ['D4', 'D9'], verdict: 'drop', words: '' },
        { ids: ['D5'], verdict: 'a person decides', words: 'Which of the two holds?' },
      ],
    },
  ],
});

/** What stands under one heading of the page. */
const under = (heading: string): string =>
  settled.split('\n# ').find((part) => part.startsWith(heading)) ?? '';

describe('settle', () => {
  it('puts the findings of a concept back under its words', () => {
    expect(under('Concepts')).toMatch(/Sweep, unless it is wet\.\n- D1 .*Finding D1.*\n- D2 /);
  });

  it('keeps every finding that is in no concept, a mended one with its new words', () => {
    expect(under('Findings by themselves')).toContain('- Mended words. (was: D3 ');
    expect(under('Findings by themselves')).not.toContain('Finding D1.');
  });

  it('names what a reader named and no judge settled, and lets no such doubt pass as sound', () => {
    expect(under('Named by a reader, no verdict')).toMatch(/wrong kind\n- D6 /);
    expect(under('Named by a reader, no verdict')).toMatch(/near\n- D7 .*\n- D8 /);
    expect(under('Named by a reader, no verdict')).not.toContain('- D1 ');
    expect(under('Findings by themselves')).not.toContain('Finding D6.');
  });

  it('names the files that no reader or no judge came back from', () => {
    expect(under('Files that no reader read')).toContain('r002');
    expect(under('Files that no judge settled')).toContain('r002');
  });

  it('sets apart what a person decides and what was dropped, and names an id that is no finding', () => {
    expect(under('For a person')).toMatch(/Which of the two holds\?\n- D5 /);
    expect(under('Dropped')).toContain('Finding D4.');
    expect(under('Ids that no finding has')).toContain('D9');
  });
});
