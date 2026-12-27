import { describe, expect, it } from 'vitest';

import { coverageOf } from './coverage.js';

const sections = [
  { id: 's001', body: '# Sweeping\n\nSweep the floor each night, unless it is wet.\n' },
  { id: 's002', body: 'Feed the cat at noon.\n' },
];
const pairs = ['s001 duty', 's001 harm', 's002 duty', 's002 harm'];

const scan = (section: string, kind: string, first_words: string, findings: string[] = []) => ({
  section,
  kind,
  first_words,
  findings,
});
const SWEEP = 'Sweeping Sweep the floor each night, unless it is';
const FEED = 'Feed the cat at noon.';

describe('coverageOf', () => {
  it('counts a scan as done only where its first words are those of its section', () => {
    const { notScanned } = coverageOf({
      pairs,
      sections,
      scans: [
        scan('s001', 'duty', SWEEP),
        scan('s001', 'harm', 'not read'),
        scan('s002', 'duty', 'Welcome to the bakery, dear reader'),
      ],
    });
    expect(notScanned).toStrictEqual(['s001 harm', 's002 duty', 's002 harm']);
  });

  it('takes first words that were copied with a slip', () => {
    const slip = scan('s001', 'duty', '# Sweeping: sweep the floors each night unless it is');
    expect(coverageOf({ pairs: ['s001 duty'], sections, scans: [slip] }).notScanned).toEqual([]);
  });

  it('names the sections in which nothing was found, and counts the empty scans of each kind', () => {
    const { nothingFoundIn, emptyScans } = coverageOf({
      pairs,
      sections,
      scans: [
        scan('s001', 'duty', SWEEP, ['Sweep.']),
        scan('s001', 'harm', SWEEP),
        scan('s002', 'duty', FEED),
        scan('s002', 'harm', FEED),
      ],
    });
    expect(nothingFoundIn).toStrictEqual(['s002']);
    expect(emptyScans).toStrictEqual({ duty: 1, harm: 2 });
  });

  it('takes the last scan of a pair that read its section, an empty one too', () => {
    const { counted } = coverageOf({
      pairs,
      sections,
      scans: [
        scan('s002', 'duty', FEED, ['old']),
        scan('s002', 'duty', FEED, ['new']),
        scan('s002', 'duty', 'not read'),
        scan('s002', 'harm', FEED, ['old']),
        scan('s002', 'harm', FEED),
      ],
    });
    expect(counted.map(({ findings }) => findings)).toStrictEqual([['new'], []]);
  });

  it('sets apart the scans of a pair that the run does not have', () => {
    const stray = scan('s081', 'duty', FEED, ['Lost.']);
    const { counted, notOfThisRun } = coverageOf({ pairs, sections, scans: [stray] });
    expect(counted).toStrictEqual([]);
    expect(notOfThisRun).toStrictEqual(['s081 duty']);
  });
});
