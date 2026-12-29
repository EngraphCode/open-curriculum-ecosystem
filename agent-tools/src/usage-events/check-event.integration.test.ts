/**
 * Proves, over a small ontology in memory, how an event is judged: which broken
 * rule is reported, and that no value of the event is.
 *
 * Whether the ontology's own rules are right is held by its cases, which
 * `validate-usage-events` runs.
 */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { treeOf } from '../plans/test-helpers/tree.js';
import { checkEvent, refusalLine } from './check-event.js';
import { readEventOntology } from './event-ontology.js';
import { AGENT_EVENT } from './test-helpers/sample-event.js';
import { inOntology, ONTOLOGY_FILES, queryText } from './test-helpers/sample-ontology.js';

const { id, tokens } = AGENT_EVENT;
const PATH = `2027-01-04/${id}.json`;

/** Check a text, with some files of the ontology in place of the sample's own. */
async function checkText(text: string, path = PATH, rules: Readonly<Record<string, string>> = {}) {
  const ontology = await readEventOntology('/repo', treeOf({ ...ONTOLOGY_FILES, ...rules }));
  return checkEvent({ path, text }, unwrapOrThrow(ontology));
}

/** Check the sample event with some fields in place of its own. */
async function checkChanged(change: object, path = PATH) {
  return checkText(JSON.stringify({ ...AGENT_EVENT, ...change }), path);
}

const withEffort = (effort: string) => ({ tokens: [{ ...tokens[0], effort }] });

const refused = (rule: string, field: string) => ({ ok: true, value: { rule, field } });

it('has nothing to say of an event that breaks no rule', async () => {
  expect(await checkChanged({})).toStrictEqual({ ok: true, value: undefined });
});

describe('an identifier or a word that JSON-LD would take for another spelling of a right one', () => {
  const plan = '11111111-2222-4333-8444-555555555555';

  it.each([
    ['a whole address', { serves: `https://terms.example.org/planning/${plan}` }, 'serves'],
    ['a relative address', { serves: `./${plan}` }, 'serves'],
    [
      'the whole address of a word',
      { run: 'https://terms.example.org/usage-events#review' },
      'run',
    ],
    [
      'the whole address of a type',
      { type: 'https://terms.example.org/usage-events#UsageEvent' },
      'type',
    ],
    [
      'the whole address of an effort',
      withEffort('https://terms.example.org/usage-events#medium'),
      'effort',
    ],
  ])('is refused: %s', async (_, change, field) => {
    expect(await checkChanged(change)).toStrictEqual(refused('field-value', field));
  });
});

describe('a value of which JSON-LD makes no statement, or no graph at all', () => {
  it.each([
    ['a word with spaces that is on no list', { run: 'building it now' }, 'run'],
    ['a key of the context as a word', { run: 'type' }, 'run'],
    ['a quote mark in an identifier', { serves: 'a"b' }, 'serves'],
    ['a number as the type', { type: 41 }, 'type'],
    ['a type with spaces', { type: 'an event' }, 'type'],
    ['a number too large for JSON to hold', { turns: 'TOO_LARGE' }, 'turns'],
    ['half of a pair of code units', { ended_at: '\ud800' }, 'ended_at'],
  ])('is refused by its field: %s', async (_, change, field) => {
    const text = JSON.stringify({ ...AGENT_EVENT, ...change }).replace('"TOO_LARGE"', '1e999');

    expect(await checkText(text)).toStrictEqual(refused('field-value', field));
  });
});

describe('a number that is not whole, or is below 0', () => {
  // JSON-LD would write each as the whole number 0.
  it.each([
    ['a very small one', { turns: 1e-7 }, 'turns'],
    ['a very small one below 0', { turns: -1e-7 }, 'turns'],
    ['one in an entry of tokens', { tokens: [{ ...tokens[0], input: 1e-7 }] }, 'input'],
  ])('is refused, though written with no point: %s', async (_, change, field) => {
    expect(await checkChanged(change)).toStrictEqual(refused('field-value', field));
  });
});

describe('event-id', () => {
  it.each([
    ['the name of the file has no ending', {}, `2027-01-04/${id}`],
    ['the file has another name', {}, '2027-01-04/another.json'],
    ['the name could be no address', { id: 'a"b' }, '2027-01-04/a"b.json'],
    ['it is a number', { id: 41 }, '2027-01-04/41.json'],
  ])('is broken where %s', async (_, change, path) => {
    expect(await checkChanged(change, path)).toStrictEqual(refused('event-id', 'id'));
  });
});

describe('what the graph cannot show', () => {
  it('is a start on another day than the folder', async () => {
    expect(await checkChanged({}, `2027-01-05/${id}.json`)).toStrictEqual(
      refused('start-and-day', 'started_at'),
    );
  });

  it.each([1079, 1081])('is a working time of %i, which is not the sum', async (seconds) => {
    expect(await checkChanged({ active_seconds: seconds })).toStrictEqual(
      refused('stretches', 'active_seconds'),
    );
  });

  it.each([
    ['up', '2027-01-04T10:31:00.500Z', 1081],
    ['down', '2027-01-04T10:31:00.499Z', 1080],
  ])('rounds a sum %s to the nearest second', async (_, to, seconds) => {
    const [first] = AGENT_EVENT.stretches;
    const stretches = [first, { from: '2027-01-04T10:17:00.000Z', to }];

    expect(await checkChanged({ stretches, active_seconds: seconds })).toStrictEqual({
      ok: true,
      value: undefined,
    });
  });
});

describe('of several broken rules', () => {
  it.each([
    [
      'the first by the order of the rules, whoever found it',
      { active_seconds: 1, tokens: [{ ...tokens[0], model: 'another' }], run: 'x' },
      ['field-value', 'run'],
    ],
    [
      'one that the graph cannot show, before a later one that it does',
      { active_seconds: 1, tokens: [{ ...tokens[0], model: 'another' }] },
      ['stretches', 'active_seconds'],
    ],
    [
      'the first by the order of the fields, for one rule',
      { turns: 'x', ended_at: 'x' },
      ['field-value', 'ended_at'],
    ],
    [
      'a time that is none, and not what follows from it',
      { started_at: 41, ended_at: 'x' },
      ['field-value', 'started_at'],
    ],
  ])('reports %s', async (_, change, [rule = '', field = '']) => {
    expect(await checkChanged(change)).toStrictEqual(refused(rule, field));
  });
});

describe('a value that may be private', () => {
  const MARKER = 'zebra';

  it.each([
    ['a word', { run: MARKER }],
    ['an identifier with a quote mark', { serves: `${MARKER}"b` }],
    ['the id', { id: MARKER }],
    ['a time', { ended_at: MARKER }],
    ['a number', { turns: MARKER }],
    ['the name of a model', { tokens: [{ ...tokens[0], model: MARKER }] }],
    ['a list of names', { not_known: [MARKER] }],
    ['a value beside an unknown key', { cost: MARKER }],
  ])('is in no refusal, as %s', async (_, change) => {
    const checked = await checkChanged(change);

    expect(checked).toHaveProperty('value.rule');
    expect(JSON.stringify(checked)).not.toContain(MARKER);
  });

  it.each([
    ['a text that is no JSON', `{ "role": ${MARKER} }`],
    [
      'the first of two values of one key',
      `{ "role": "${MARKER}", ${JSON.stringify(AGENT_EVENT).slice(1)}`,
    ],
  ])('is in no refusal, as %s', async (_, text) => {
    const checked = await checkText(text);

    expect(checked).toHaveProperty('value.rule');
    expect(JSON.stringify(checked)).not.toContain(MARKER);
  });

  it.each([
    ['that puts a value in its message', 'open-string-x', 'STR(?end)'],
    ['whose row it cannot fill', 'open-string-x', '?end'],
    ['whose name is that of no rule', 'weather', '"ended_at"'],
  ])('is in no error where the fault is in a query %s', async (_, name, message) => {
    const file = inOntology(`queries/form/${name}.rq`);
    const text = JSON.stringify({ ...AGENT_EVENT, ended_at: MARKER });
    const checked = await checkText(text, PATH, {
      [file]: queryText('?subject usage:endedAt ?end', message),
    });

    expect(checked).toMatchObject({ ok: false, error: { name: 'could-not-check' } });
    expect(JSON.stringify(checked)).toContain(PATH);
    expect(JSON.stringify(checked)).not.toContain(MARKER);
  });
});

describe('a refusal on one line', () => {
  it.each([
    [{ rule: 'field-value', field: 'turns' }, 'a.json: field-value: turns'],
    [{ rule: 'no-object' }, 'a.json: no-object: it holds no JSON object'],
    [{ rule: 'unknown-key', field: 'a\nb' }, String.raw`a.json: unknown-key: "a\nb"`],
    [{ rule: 'unknown-key', field: '\u202e' }, String.raw`a.json: unknown-key: "\u{202e}"`],
  ] as const)('names the file, the rule and the field', (refusal, line) => {
    expect(refusalLine('a.json', refusal)).toBe(line);
  });
});
