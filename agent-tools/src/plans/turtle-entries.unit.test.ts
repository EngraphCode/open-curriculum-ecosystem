/** Proves how the entries of a plan are joined into its fields, what is set aside, and what is refused. */

import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { planWordsOf } from './plan-words.js';
import { readOntology } from './build-graph.js';
import { readTurtle } from './read-turtle.js';
import { ontologyFiles } from './test-helpers/samples.js';
import { joinEntries } from './turtle-entries.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

const PREFIXES = `
@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
`;

const quadsOf = (turtle: string) =>
  unwrap(readTurtle([{ path: 'a.ttl', text: `${PREFIXES}${turtle}` }]));

const { page: terms } = planWordsOf(unwrap(readOntology(ontologyFiles)));

const joined = (turtle: string) => joinEntries(quadsOf(turtle), terms);

/** The faults that a plan is refused with where it has these statements too. */
const faultsWith = (turtle: string): string =>
  joined(`:one a p:WorkPlan . ${turtle}`).faults.join('\n');

/** An entry of the reason of the plan. */
const entry = (name: string, place: string, more = ''): string =>
  `:${name} a p:Entry ; p:entryOf :one ; p:ofField p:why ; p:place ${place} ; p:text "${name}" ${more} .`;

describe('the entries of a field', () => {
  it('are joined by their places into the text to the letter, whatever their order in the file', () => {
    const { quads, faults } = joined(String.raw`
:b a p:Entry ; p:entryOf :one ; p:ofField p:why ; p:place 2 ;
  p:layoutBefore "\n- " ; p:text "it *is* late" ; p:layoutAfter ".\n" .
:one a p:WorkPlan .
:a a p:Entry ; p:entryOf :one ; p:ofField p:why ; p:place 1 ; p:layoutBefore "- " ; p:text "it is dark" .
`);

    expect(faults).toStrictEqual([]);
    expect(quads).toStrictEqual(
      quadsOf(String.raw`:one a p:WorkPlan ; p:why "- it is dark\n- it *is* late.\n" .`),
    );
  });

  it('are joined past the ninth in the order of the numbers', () => {
    const places = ['10', '2', '1', '3', '4', '5', '6', '7', '8', '9'];
    const entries = places.map((place) => entry(`n${place}`, place));
    const { quads } = joined([':one a p:WorkPlan .', ...entries].join('\n'));

    expect(quads.at(-1)?.object.value).toBe('n1n2n3n4n5n6n7n8n9n10');
  });

  it('keep what stands after one of them, before the next one too', () => {
    const { quads, faults } = joined(
      `:one a p:WorkPlan . ${entry('a', '1', '; p:layoutAfter "."')} ${entry('b', '2', '; p:layoutBefore " "')}`,
    );

    expect(faults).toStrictEqual([]);
    expect(quads.at(-1)?.object.value).toBe('a. b');
  });

  it('make each field by itself, of the plan and of each part', () => {
    const { quads, faults } = joined(`
:one a p:WorkPlan ; p:hasCriterion :two .
${entry('a', '1')}
:b a p:Entry ; p:entryOf :one ; p:ofField p:job ; p:place 1 ; p:text "b" .
:c a p:Entry ; p:entryOf :two ; p:ofField p:text ; p:place 1 ; p:text "c" .
`);

    expect(faults).toStrictEqual([]);
    expect(quads).toStrictEqual(
      quadsOf(
        ':one a p:WorkPlan ; p:hasCriterion :two ; p:why "a" ; p:job "b" . :two p:text "c" .',
      ),
    );
  });

  it('are set aside with all that they say, and with the waits, what does not wait and the orders of lists', () => {
    const aside = `
${entry('a', '1', '; a p:Reason ; p:readAs p:asWhy ; p:tellsWait :w ; p:tellsNoWait :n ; p:inOrder true')}
:w a p:ToldWait ; p:firstThing :two ; p:thenThing :three ; p:holdsBack true .
:n a p:ToldNoWait ; p:firstThing :three ; p:thenThing :two .
:o a p:ListOrder ; p:orderIn :one ; p:orderOf p:hasCriterion ; p:orderMeans p:noOrder ; p:inOrder false .
`;
    const { quads, setAside, faults } = joined(`:one a p:WorkPlan . ${aside}`);

    expect(faults).toStrictEqual([]);
    expect(quads).toStrictEqual(quadsOf(':one a p:WorkPlan ; p:why "a" .'));
    expect(setAside).toStrictEqual(quadsOf(aside));
  });

  it('may be none, and then every statement stays as it is', () => {
    const quads = quadsOf(':one a p:WorkPlan ; p:why "So." ; p:place 1 .');

    expect(joinEntries(quads, terms)).toStrictEqual({ quads, setAside: [], faults: [] });
  });
});

describe('the entries of a plan are refused, by what is wrong and what to do', () => {
  const fields = 'p:entryOf :one ; p:ofField p:why';

  it.each([
    [
      'a field whole and in entries',
      `:one p:why "So." . ${entry('a', '1')}`,
      'both whole and in entries',
    ],
    ['a doubled place', `${entry('a', '1')} ${entry('b', '1')}`, 'counted from 1'],
    ['a missing place', `${entry('a', '1')} ${entry('b', '3')}`, 'counted from 1'],
    ['places from 0', `${entry('a', '0')} ${entry('b', '1')}`, 'counted from 1'],
    ['a place that is a text', entry('a', '"1"'), '`place` of the entry'],
    ['a place that is no whole number', entry('a', '1.5'), '`place` of the entry'],
    ['two places', entry('a', '1, 2'), '`place` of the entry'],
    ['no place', `:a a p:Entry ; ${fields} ; p:text "a" .`, '`place` of the entry'],
    ['no text', `:a a p:Entry ; ${fields} ; p:place 1 .`, '`text` of the entry'],
    ['two texts', entry('a', '1', '; p:text "b"'), '`text` of the entry'],
    [
      'a text in a language',
      `:a a p:Entry ; ${fields} ; p:place 1 ; p:text "a"@en .`,
      '`text` of the entry',
    ],
    [
      'a text that is a number',
      `:a a p:Entry ; ${fields} ; p:place 1 ; p:text 7 .`,
      '`text` of the entry',
    ],
    [
      'nothing that it is of',
      ':a a p:Entry ; p:ofField p:why ; p:place 1 ; p:text "a" .',
      '`entryOf` of the entry',
    ],
    ['two things that it is of', entry('a', '1', '; p:entryOf :two'), '`entryOf` of the entry'],
    [
      'no field',
      ':a a p:Entry ; p:entryOf :one ; p:place 1 ; p:text "a" .',
      '`ofField` of the entry',
    ],
    ['two fields', entry('a', '1', '; p:ofField p:job'), '`ofField` of the entry'],
    [
      'an order of a list of another plan, which this one only names',
      ':one p:waitsFor :link . :link p:toPlan :two . :o a p:ListOrder ; p:orderIn :two .',
      '`orderIn` of the order of a list',
    ],
    [
      'an order of a list of a thing that is nowhere',
      ':o a p:ListOrder ; p:orderIn <https://example.org/elsewhere/x> .',
      '`orderIn` of the order of a list',
    ],
    [
      'an order of a list that two things hold',
      ':o a p:ListOrder ; p:orderIn :one, :two .',
      '`orderIn` of the order of a list',
    ],
    [
      'a field that is a text',
      ':a a p:Entry ; p:entryOf :one ; p:ofField "why" ; p:place 1 ; p:text "a" .',
      '`ofField` of the entry',
    ],
    [
      'a layout given twice',
      entry('a', '1', '; p:layoutBefore "- ", "* "'),
      '`layoutBefore` of the entry',
    ],
    [
      'an ending given twice',
      entry('a', '1', '; p:layoutAfter ".", "!"'),
      '`layoutAfter` of the entry',
    ],
    [
      'a layout in a language',
      entry('a', '1', '; p:layoutBefore "- "@en'),
      '`layoutBefore` of the entry',
    ],
    [
      'something that is not in the file',
      ':a a p:Entry ; p:entryOf :gone ; p:ofField p:why ; p:place 1 ; p:text "a" .',
      'is not in this file',
    ],
    [
      'a plan that is said to be the order of a list',
      ':one a p:ListOrder ; p:title "One" .',
      'is a plan, and is also',
    ],
    ['a wait that none tells', ':w a p:ToldWait ; p:firstThing :one .', 'Name it by `tellsWait`'],
    [
      'a wait that one tells as none',
      `${entry('a', '1', '; p:tellsNoWait :w')} :w a p:ToldWait .`,
      'Name it by `tellsWait`',
    ],
    [
      'what does not wait, where none tells it',
      ':n a p:ToldNoWait ; p:firstThing :one .',
      'Name it by `tellsNoWait`',
    ],
    [
      'what does not wait, where one tells it as a wait',
      `${entry('a', '1', '; p:tellsWait :n')} :n a p:ToldNoWait .`,
      'Name it by `tellsNoWait`',
    ],
    [
      'one thing that is both a wait and what does not wait',
      `${entry('a', '1', '; p:tellsWait :w ; p:tellsNoWait :w')} :w a p:ToldWait, p:ToldNoWait .`,
      'is both a `ToldWait` and a `ToldNoWait`',
    ],
  ])('with %s', (_, turtle, words) => {
    expect(faultsWith(turtle)).toContain(words);
  });

  it('with each fault that is there', () => {
    const faults = faultsWith(`:a a p:Entry ; p:entryOf :one ; p:place 1 . :w a p:ToldWait .`);

    expect(faults).toContain('`text` of the entry');
    expect(faults).toContain('`ofField` of the entry');
    expect(faults).toContain('told by no entry');
  });
});
