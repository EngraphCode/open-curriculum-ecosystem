/** Proves how the gains of a file are given back as the block of a page, what is set aside, and what is refused. */

import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import { planWordsOf } from './plan-words.js';
import { readTurtle } from './read-turtle.js';
import { ontologyFiles } from './test-helpers/samples.js';
import { wholePlan } from './turtle-gains.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

const quadsOf = (turtle: string) =>
  unwrap(
    readTurtle([
      { path: 'a.ttl', text: `@prefix : <${PLAN_BASE}> .\n@prefix p: <${PLAN}> .\n${turtle}` },
    ]),
  );

const { page: terms } = planWordsOf(unwrap(readOntology(ontologyFiles)));

const whole = (turtle: string) => wholePlan(quadsOf(turtle), terms);

/** A gain that says all that one says, but for its place, with more. */
const gain = (name: string, more: string): string =>
  `:${name} a p:Gain ; p:who "${name}" ; p:when "Now." ; p:value "See." ; p:notYet "New." ; ${more} .`;

const WITH_ONE = ':one a p:WorkPlan ; p:hasGain :a .';

describe('the gains of a plan', () => {
  it('are the block of a page, by their places, whatever their order in the file', () => {
    const { quads, faults } = whole(`
:b a p:Gain ; p:happened "Nine *came*." ; p:value "See." ; p:when "It rains." ; p:who "B" ; p:place 2 .
:one a p:WorkPlan ; p:hasGain :b , :a .
${gain('a', 'p:place 1')}
`);

    expect(faults).toStrictEqual([]);
    expect(quads).toStrictEqual(
      quadsOf(
        String.raw`:one a p:WorkPlan ; p:whoGains "- **a**\n  - **When:** Now.\n  - **Value:** See.\n  - **Not yet:** New.\n- **B**\n  - **When:** It rains.\n  - **Value:** See.\n  - **Happened:** Nine *came*." .`,
      ),
    );
  });

  it('are named in the order of their places, past the ninth too', () => {
    const names = Array.from({ length: 10 }, (_, index) => `g${String(10 - index)}`);
    const { gains, faults } = whole(
      [
        `:one a p:WorkPlan ; p:hasGain ${names.map((name) => ':' + name).join(', ')} .`,
        ...names.map((name) => gain(name, `p:place ${name.slice(1)}`)),
      ].join('\n'),
    );

    expect(faults).toStrictEqual([]);
    expect(gains.map(({ object }) => object.value)).toStrictEqual(
      names.toReversed().map((name) => PLAN_BASE + name),
    );
  });

  it('may have their texts in entries', () => {
    const { quads, setAside, faults } = whole(`
${WITH_ONE}
:a a p:Gain ; p:value "See." ; p:notYet "New." ; p:place 1 .
:w0 a p:Entry ; p:entryOf :a ; p:ofField p:who ; p:place 1 ; p:text "A member" .
:w1 a p:Entry ; p:entryOf :a ; p:ofField p:when ; p:place 1 ; p:text "It rains," .
:w2 a p:Entry ; p:entryOf :a ; p:ofField p:when ; p:place 2 ; p:layoutBefore " " ; p:text "and it is late." .
`);

    expect(faults).toStrictEqual([]);
    expect(quads.at(-1)?.object.value).toContain(
      '- **A member**\n  - **When:** It rains, and it is late.\n',
    );
    expect(new Set(setAside.map(({ subject }) => subject.value))).toStrictEqual(
      new Set(['w0', 'w1', 'w2'].map((name) => PLAN_BASE + name)),
    );
  });

  it.each([
    [
      'no value',
      ':a a p:Gain ; p:who "A" ; p:when "Now." ; p:place 1 .',
      '- **A**\n  - **When:** Now.',
    ],
    ['no who', ':a a p:Gain ; p:when "Now." ; p:place 1 .', '- ****\n  - **When:** Now.'],
    [
      'an empty text',
      ':a a p:Gain ; p:who "A" ; p:when "" ; p:place 1 .',
      '- **A**\n  - **When:** ',
    ],
    [
      'a text that shows nothing',
      ':a a p:Gain ; p:who "A" ; p:when "&nbsp;" ; p:place 1 .',
      '- **A**\n  - **When:** &nbsp;',
    ],
    [
      'both what happened and what did not',
      ':a a p:Gain ; p:who "A" ; p:notYet "New." ; p:happened "Once." ; p:place 1 .',
      '- **A**\n  - **Happened:** Once.\n  - **Not yet:** New.',
    ],
  ])('are given with %s as a page has them, for the rules to judge', (_, turtle, block) => {
    const { quads, faults } = whole(`${WITH_ONE} ${turtle}`);

    expect(faults).toStrictEqual([]);
    expect(quads.at(-1)?.object.value).toBe(block);
  });

  it('come with what no page says of them, for the rules to judge', () => {
    const { setAside, faults } = whole(`${WITH_ONE} ${gain('a', 'p:place 1 ; p:valeu "Seen."')}`);

    expect(faults).toStrictEqual([]);
    expect(setAside).toStrictEqual(quadsOf(':a p:valeu "Seen." .'));
  });

  it('may be none, and then every statement stays as it is', () => {
    const quads = quadsOf(':one a p:WorkPlan ; p:whoGains "- **A**" .');

    expect(wholePlan(quads, terms)).toStrictEqual({ quads, setAside: [], gains: [], faults: [] });
  });
});

describe('the gains of a plan are refused, by what is wrong and what to do,', () => {
  const texts = (more: string): string => `${WITH_ONE} :a a p:Gain ; p:place 1 ; ${more} .`;
  const twoWith = (first: string, second: string): string =>
    `:one a p:WorkPlan ; p:hasGain :a, :b . ${gain('a', first)} ${gain('b', second)}`;

  it.each([
    [
      'a block too',
      `${WITH_ONE} :one p:whoGains "- **A**" . ${gain('a', 'p:place 1')}`,
      'both `whoGains`',
    ],
    ['a doubled place', twoWith('p:place 1', 'p:place 1'), 'counted from 1'],
    ['a place left out', twoWith('p:place 1', 'p:place 3'), 'counted from 1'],
    ['no place', `${WITH_ONE} :a a p:Gain ; p:who "A" .`, 'counted from 1'],
    ['two places', `${WITH_ONE} ${gain('a', 'p:place 1, 2')}`, 'counted from 1'],
    ['a place that is a text', `${WITH_ONE} ${gain('a', 'p:place "1"')}`, 'a whole number'],
    [
      'a place that is no whole number',
      `${WITH_ONE} ${gain('a', 'p:place 1.5')}`,
      'a whole number',
    ],
    [
      'a line break in a text',
      texts(String.raw`p:who "A" ; p:when "Now.\n    Or not."`),
      'on one line',
    ],
    ['a line break in the who', texts(String.raw`p:who "A\nB"`), 'on one line'],
    [
      'a carriage return in a text',
      texts(String.raw`p:who "A" ; p:value "See.\rOr."`),
      'on one line',
    ],
    ['a space round a text', texts('p:who "A" ; p:when " Now."'), 'no space round it'],
    ['bold marks in the who', texts('p:who "A** and **B"'), 'no `**`'],
    ['a who that is a label', texts('p:who "When:"'), 'star or colon at its end'],
    ['a star at the end of the who', texts('p:who "An *agent*"'), 'star or colon at its end'],
    ['two who', texts('p:who "A", "B"'), 'more than one `who`'],
    ['a text in a language', texts('p:who "A" ; p:when "Now."@en'), '`when` of the gain'],
    ['an address for a text', texts('p:who :b'), '`who` of the gain'],
    ['a gain that no plan has', `:one a p:WorkPlan . ${gain('a', 'p:place 1')}`, 'held by no plan'],
    ['a gain and no plan', gain('a', 'p:place 1'), 'held by no plan'],
    [
      'a gain that a part has',
      `:one a p:WorkPlan ; p:hasCriterion :two . :two p:hasGain :a . ${gain('a', 'p:place 1')}`,
      'is no plan',
    ],
    ['a gain that is not there', WITH_ONE, 'is no gain in this file'],
    [
      'a gain with no address',
      ':one a p:WorkPlan ; p:hasGain [ a p:Gain ; p:who "A" ; p:place 1 ] .',
      'A gain has no id. Give it a UUIDv7, as `:<id>`, wherever this file names it.',
    ],
    [
      'a gain that is a plan',
      ':one a p:WorkPlan, p:Gain ; p:hasGain :one ; p:place 1 .',
      'is also said to be a gain',
    ],
  ])('with %s', (_, turtle, words) => {
    expect(whole(turtle).faults.join('\n')).toContain(words);
  });

  it('after the faults of its entries, which are told alone', () => {
    const { faults } = whole(
      `${WITH_ONE} :a a p:Gain . :w a p:Entry ; p:entryOf :a ; p:ofField p:when ; p:place 1 .`,
    );

    expect(faults).toStrictEqual([expect.stringContaining('`text` of the entry')]);
  });
});
