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
const LONG_BODY =
  'Lock the back door at six, check that the oven is cold, and put out the lamps. ' +
  'Leave the front window open a little in summer, but never in a storm, and take the key ' +
  'to the neighbour across the street.\nWrite in the book who closed the shop, and at what time.\n';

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

  it.each([
    ['its section from the first word on, at much greater length than asked', LONG_BODY],
    [
      'the ten words asked for, and then the words of another text',
      'Lock the back door at six, check that the oven: dear reader, welcome to our bakery',
    ],
    [
      'a heading from above its section, and then the section at length',
      `Closing rules for evening staff. ${LONG_BODY}`,
    ],
    [
      'a long heading from above its section, and then 25 words of the section',
      'Closing rules for all the evening staff of the bakery. Lock the back door at six, check ' +
        'that the oven is cold, and put out the lamps. Leave the front window open a little in summer',
    ],
  ])('keeps the findings of a scan that copied %s', (_, copied) => {
    const { counted, notOpened } = coverageOf({
      pairs: ['s001 duty'],
      sections: [{ id: 's001', body: LONG_BODY }],
      scans: [scan('s001', 'duty', copied, ['Lock the door.'])],
    });
    expect(counted.flatMap(({ findings }) => findings)).toStrictEqual(['Lock the door.']);
    expect(notOpened).toStrictEqual([]);
  });

  it.each([
    [
      'another text after only five right words',
      'Lock the back door at noon, dear reader, welcome to our bakery',
    ],
    ['words from far down the section', 'Write in the book who closed the shop and at what time'],
  ])('refuses a scan that copied %s', (_, copied) => {
    const { counted, notOpened } = coverageOf({
      pairs: ['s001 duty'],
      sections: [{ id: 's001', body: LONG_BODY }],
      scans: [scan('s001', 'duty', copied, ['A guess.'])],
    });
    expect(counted).toStrictEqual([]);
    expect(notOpened).toStrictEqual(['s001 duty']);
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

  it.each([
    ['many first', ['one', 'two', 'three'], ['four']],
    ['few first', ['four'], ['one', 'two', 'three']],
    ['an empty second look', ['one'], []],
  ])('keeps what every scan of a pair found: %s', (_, first, second) => {
    const { counted, scannedAgain } = coverageOf({
      pairs,
      sections,
      scans: [scan('s002', 'duty', FEED, first), scan('s002', 'duty', FEED, second)],
    });
    expect(counted.flatMap(({ findings }) => findings)).toStrictEqual([...first, ...second]);
    expect(scannedAgain).toBe(1);
  });

  it('lets a scan that did not open its section add nothing and take nothing away', () => {
    const { counted, notScanned, scannedAgain } = coverageOf({
      pairs: ['s002 duty'],
      sections,
      scans: [scan('s002', 'duty', FEED, ['one']), scan('s002', 'duty', 'not read', ['guess'])],
    });
    expect(counted.flatMap(({ findings }) => findings)).toStrictEqual(['one']);
    expect(notScanned).toStrictEqual([]);
    expect(scannedAgain).toBe(0);
  });

  it('names each scan that did not open its section, also where another scan opened it', () => {
    const { notOpened, notOpenedScans, notScanned } = coverageOf({
      pairs: ['s002 duty', 's002 harm'],
      sections,
      scans: [
        scan('s002', 'duty', FEED, ['one']),
        scan('s002', 'duty', 'not read', ['guess']),
        scan('s002', 'harm', 'not read'),
        scan('s081', 'duty', 'not read'),
      ],
    });
    expect(notOpened).toStrictEqual(['s002 duty', 's002 harm']);
    expect(notOpenedScans).toBe(2);
    expect(notScanned).toStrictEqual(['s002 harm']);
  });

  it('sets apart the scans of a pair that the run does not have', () => {
    const stray = scan('s081', 'duty', FEED, ['Lost.']);
    const { counted, notOfThisRun } = coverageOf({ pairs, sections, scans: [stray] });
    expect(counted).toStrictEqual([]);
    expect(notOfThisRun).toStrictEqual(['s081 duty']);
  });
});
