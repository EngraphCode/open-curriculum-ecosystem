/** Proves which lines under `## Who gains` are read as an entry, that every other line is told, and that it is so at each level. */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import { describe, expect, it } from 'vitest';

import { gainFacts, readGains } from './gain-facts.js';
import { PLAN, RDF_TYPE } from './vocabulary.js';

const WHO = '- **A member**';
const WHEN = '  - **When:** They need a drill tonight.';
const VALUE = '  - **Value:** See which drills are in.';
const HAPPENED = '  - **Happened:** Nine came for one that was out.';
const ENTRY = [WHO, WHEN, VALUE, HAPPENED];

const read = (...lines: readonly string[]) => readGains(lines.join('\n'));

const GAIN = {
  who: 'A member',
  parts: [
    { name: 'when', text: 'They need a drill tonight.' },
    { name: 'value', text: 'See which drills are in.' },
    { name: 'happened', text: 'Nine came for one that was out.' },
  ],
};

describe('an entry', () => {
  it('has its who, its when, its value and what happened', () => {
    expect(read(...ENTRY)).toStrictEqual({ gains: [GAIN], notRead: [] });
  });

  it('may stand beside others, with blank lines and spaces at the end of a line', () => {
    expect(read(...ENTRY, '', `${WHO}  `, '', WHEN, VALUE, HAPPENED)).toStrictEqual({
      gains: [GAIN, GAIN],
      notRead: [],
    });
  });

  it('may say what has not happened yet', () => {
    const { gains, notRead } = read(WHO, WHEN, VALUE, '  - **Not yet:** The page is new.');
    expect(gains[0]?.parts.at(-1)).toStrictEqual({ name: 'notYet', text: 'The page is new.' });
    expect(notRead).toStrictEqual([]);
  });

  it('has a text that runs on over the next lines', () => {
    const { gains, notRead } = read(WHO, WHEN, '    And it rains.', '', '    `now` is late.');
    expect(gains[0]?.parts).toStrictEqual([
      { name: 'when', text: 'They need a drill tonight. And it rains. `now` is late.' },
    ]);
    expect(notRead).toStrictEqual([]);
  });

  it.each([
    ['a part', [WHO, VALUE], ['value']],
    ['every part', [WHO], []],
  ])('is given without %s that it lacks', (_what, lines, names) => {
    const { gains, notRead } = read(...lines);
    expect(gains.map(({ parts }) => parts.map(({ name }) => name))).toStrictEqual([names]);
    expect(notRead).toStrictEqual([]);
  });

  it('is given with an empty text, and with a part that stands twice', () => {
    expect(read('- ****', '  - **When:**', WHEN).gains).toStrictEqual([
      {
        who: '',
        parts: [
          { name: 'when', text: '' },
          { name: 'when', text: 'They need a drill tonight.' },
        ],
      },
    ]);
  });
});

describe('a text that shows its reader nothing', () => {
  it('is given as an empty one', () => {
    expect(read('- **&nbsp;**', '  - **When:** &#8203;', '    &emsp;').gains).toStrictEqual([
      { who: '', parts: [{ name: 'when', text: '' }] },
    ]);
  });

  it('is no text that shows a word beside it', () => {
    expect(read('- **A&nbsp;member**').gains).toStrictEqual([{ who: 'A&nbsp;member', parts: [] }]);
  });
});

describe('a line that is not read', () => {
  it.each([
    ['a sentence before the entries', ['Many gain.', ...ENTRY], ['Many gain.']],
    ['a sentence after them', [...ENTRY, '', 'Many gain.'], ['Many gain.']],
    ['a who that is not bold', ['- A member'], ['- A member']],
    ['words after the bold', ['- **A member** gains'], ['- **A member** gains']],
    ['two in bold', ['- **A** and **B**'], ['- **A** and **B**']],
    ['a label in the place of a who', ['- **Who:**'], ['- **Who:**']],
    ['a part before the who', [WHEN, ...ENTRY], [WHEN]],
    ['a part that comes too late', [WHO, VALUE, WHEN], [WHEN]],
    ['a part with another label', [WHO, '  - **Whom:** A.'], ['  - **Whom:** A.']],
    ['a part at another indent', [WHO, '    - **When:** Now.'], ['    - **When:** Now.']],
    ['a part inside a part', [WHO, WHEN, `  ${VALUE}`], [`  ${VALUE}`]],
    ['a text at another indent', [WHO, WHEN, '  And it rains.'], ['  And it rains.']],
    ['a text under the who', [WHO, '    Or two.'], ['    Or two.']],
    ['a quotation in a text', [WHO, WHEN, '    > Now.'], ['    > Now.']],
    ['a block of code in a text', [WHO, WHEN, '    ```', '    x'], ['    ```', '    x']],
    ['the fence of a block of code', ['```', ...ENTRY, '```'], ['```', '```']],
    ['code by its indent', ENTRY.map((line) => `    ${line}`), ENTRY.map((line) => `    ${line}`)],
  ])('is %s', (_what, lines, notRead) => {
    expect(read(...lines).notRead).toStrictEqual(notRead);
  });
});

describe('the gains that two files hold', () => {
  it('stay with their own plan, each under the address that its file gives it', () => {
    const [one, two] = [namedNode(`${PLAN}one`), namedNode(`${PLAN}two`)];
    const has = namedNode(`${PLAN}hasGain`);
    const inFiles = [
      quad(one, has, namedNode(`${PLAN}a`)),
      quad(two, has, namedNode(`${PLAN}b`)),
      quad(two, has, namedNode(`${PLAN}c`)),
    ];
    const blocks = [
      quad(two, namedNode(`${PLAN}whoGains`), literal('- **B**\n- **C**')),
      quad(one, namedNode(`${PLAN}whoGains`), literal('- **A**')),
    ];
    const held = gainFacts(blocks, inFiles)
      .filter(({ predicate }) => ['hasGain', 'who'].some((name) => predicate.value === PLAN + name))
      .map(({ subject, object }) =>
        [subject, object].map(({ value }) => value.replace(PLAN, '')).join(' '),
      );

    expect(held).toStrictEqual(['two b', 'b B', 'two c', 'c C', 'one a', 'a A']);
  });
});

describe('the statements on who gains', () => {
  const plan = namedNode(`${PLAN}a-plan`);
  const madeFor = (level: string) =>
    gainFacts([
      quad(plan, namedNode(RDF_TYPE), namedNode(PLAN + level)),
      quad(plan, namedNode(`${PLAN}whoGains`), literal(ENTRY.join('\n'))),
    ]).map(({ predicate, object }) => [predicate.value.replace(PLAN, ''), object.value]);

  it.each(['Vision', 'Initiative', 'StrategicPlan', 'DeliveryPlan', 'WorkPlan', 'JobCard'])(
    'are made of each entry of a %s',
    (level) => {
      expect(madeFor(level)).toStrictEqual([
        ['hasGain', `${plan.value}/gain/1`],
        [RDF_TYPE, `${PLAN}Gain`],
        ['who', 'A member'],
        ['when', 'They need a drill tonight.'],
        ['value', 'See which drills are in.'],
        ['happened', 'Nine came for one that was out.'],
      ]);
    },
  );
});
