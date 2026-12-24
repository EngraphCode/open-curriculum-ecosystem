/** Proves, over a small ontology and its cases in memory, what the validator lets through and what it reports. */

import { typeSafeEntries } from '@oaknational/type-helpers';
import { describe, expect, it } from 'vitest';

import { treeOf } from '../../plans/test-helpers/tree.js';
import { AGENT_EVENT } from '../../usage-events/test-helpers/sample-event.js';
import {
  inOntology,
  ONTOLOGY_FILES,
  queryText,
} from '../../usage-events/test-helpers/sample-ontology.js';
import { runValidateUsageEvents } from './validate-command.js';

const { id, tokens } = AGENT_EVENT;
const EVENT_FILE = `2027-01-04/${id}.json`;

const eventWith = (change: object): string => JSON.stringify({ ...AGENT_EVENT, ...change });

/** The two files of a case. */
const caseOf = (name: string, says: object, change: object) => ({
  [inOntology(`cases/form/${name}/case.json`)]: JSON.stringify(says),
  [inOntology(`cases/form/${name}/${EVENT_FILE}`)]: eventWith(change),
});

const breaks = (rule: string) => ({ breaks: [rule] });

const PLANNING_FOLDER = '/repo/.agent/ontologies/planning';

/** The terms of planning, in which the kinds of fact are declared, and the homes that they state. */
const planningTerms = (homes = ''): string => `
@prefix plan: <https://example.org/oce/planning#> .
plan:useOfSession a plan:KindOfFact . ${homes}`;

const HOMES = `
@prefix plan: <https://example.org/oce/planning#> .
@prefix rule: <https://example.org/oce/planning-shapes#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
rule:kind-two-homes a sh:PropertyShape ; sh:targetClass plan:KindOfFact ;
  sh:path [ sh:inversePath plan:isHomeOf ] ; sh:maxCount 1 ; sh:message "One home alone." .
`;

/** The terms of the usage events, in which their type is the home of a kind of fact. */
const homeOf = (kind: string): string => `${ONTOLOGY_FILES[inOntology('usage-events.ttl')] ?? ''}
usage:UsageEvent <https://example.org/oce/planning#isHomeOf> <https://example.org/oce/planning#${kind}> .`;

/** One case that passes, and one for each rule. */
const FILES: Readonly<Record<string, string>> = {
  ...ONTOLOGY_FILES,
  [inOntology('usage-events.ttl')]: homeOf('useOfSession'),
  [`${PLANNING_FOLDER}/context.jsonld`]: '{ "@context": {} }',
  [`${PLANNING_FOLDER}/planning.ttl`]: planningTerms(),
  [`${PLANNING_FOLDER}/themes.ttl`]: '',
  [`${PLANNING_FOLDER}/shapes/homes.ttl`]: HOMES,
  [inOntology('queries/form/not-itself.rq')]: queryText(
    '?subject usage:serves usage:none',
    '"serves"',
  ),
  [inOntology('queries/form/proofs-time.rq')]: queryText(
    '?subject usage:turns 7',
    '"proofs_passed_at"',
  ),
  [inOntology('queries/form/tokens-entries.rq')]: queryText('?subject usage:turns 8', '"tokens"'),
  ...caseOf('right', { passes: true }, {}),
  ...caseOf('key', breaks('unknown-key'), { cost: 1 }),
  ...caseOf('there', breaks('field-there'), { turns: null }),
  ...caseOf('id', breaks('event-id'), { id: 'another' }),
  ...caseOf('value', breaks('field-value'), { turns: 'x' }),
  ...caseOf('day', breaks('start-and-day'), { started_at: '2027-01-05T10:00:00.000Z' }),
  ...caseOf('sum', breaks('stretches'), { active_seconds: 1 }),
  ...caseOf('proofs', breaks('proofs-time'), { turns: 7 }),
  ...caseOf('twice', breaks('tokens-entries'), { turns: 8 }),
  ...caseOf('model', breaks('open-string'), { tokens: [{ ...tokens[0], model: 'another' }] }),
  ...caseOf('itself', breaks('not-itself'), { serves: 'none' }),
};

/** Run the validator over the files, with some in place of their own or besides them. */
async function validate(change: Readonly<Record<string, string>> = {}) {
  return runValidateUsageEvents({
    argv: [],
    cwd: '/repo',
    fileSystem: treeOf({ ...FILES, ...change }),
  });
}

it('passes where each case gives what it says and each rule has one', async () => {
  expect(await validate()).toStrictEqual({
    exitCode: 0,
    output: ['validate-usage-events: OK (11 cases as expected).'],
    errors: [],
  });
});

describe('a fault', () => {
  it.each([
    [
      'an event that passes and should not',
      caseOf('extra', breaks('field-value'), {}),
      '- extra: expected field-value, and got: it passes',
    ],
    [
      'an event that should pass and does not',
      caseOf('extra', { passes: true }, { turns: 'x' }),
      `- extra: expected a pass, and got: ${EVENT_FILE}: field-value: turns`,
    ],
    [
      'an event that breaks another rule first',
      caseOf('extra', breaks('open-string'), { cost: 1 }),
      `- extra: expected open-string, and got: ${EVENT_FILE}: unknown-key: "cost"`,
    ],
    [
      'a rule that no case breaks',
      caseOf('itself', { passes: true }, {}),
      '- no case breaks not-itself',
    ],
    [
      'no case that passes',
      caseOf('right', breaks('field-value'), { turns: 'x' }),
      '- no case passes',
    ],
    [
      'a case with two events',
      { [inOntology('cases/form/right/2027-01-05/b.json')]: eventWith({}) },
      '- right: a case holds case.json and one event',
    ],
    [
      'an event in no folder of a day',
      {
        [inOntology('cases/form/extra/case.json')]: '{ "passes": true }',
        [inOntology('cases/form/extra/b.json')]: eventWith({}),
      },
      '- extra: the event stands in a folder with the name of its day',
    ],
    [
      'a role with no word in the context',
      {
        [inOntology('roles.ttl')]:
          `${FILES[inOntology('roles.ttl')] ?? ''} usage:runner a usage:Role ; rdfs:label "runner" .`,
      },
      '- https://example.org/oce/usage-events#runner is a value of a list, and has no word in the context',
    ],
    [
      'a role that the terms spell in another way',
      {
        [inOntology('roles.ttl')]: (FILES[inOntology('roles.ttl')] ?? '').replace(
          '"reviewer"',
          '"Reviewer"',
        ),
      },
      '- https://example.org/oce/usage-events#reviewer is "reviewer" in the context, and has another label or none',
    ],
    [
      'a kind of fact that planning gives a second home',
      {
        [`${PLANNING_FOLDER}/planning.ttl`]: planningTerms(
          'plan:Vision plan:isHomeOf plan:useOfSession .',
        ),
      },
      '- https://example.org/oce/planning#useOfSession: One home alone.',
    ],
    [
      'a home of a kind of fact that planning does not declare',
      { [inOntology('usage-events.ttl')]: homeOf('useOfSesion') },
      '- https://example.org/oce/planning#useOfSesion has a home, and is declared as no kind of fact',
    ],
    [
      'an ontology that is the home of nothing',
      {
        [inOntology('usage-events.ttl')]: ONTOLOGY_FILES[inOntology('usage-events.ttl')] ?? '',
      },
      '- https://example.org/oce/planning#useOfSession is declared as a kind of fact, and has no home. Say with plan:isHomeOf which type of document is its home.',
    ],
    [
      'a kind of fact that neither ontology gives a home',
      { [`${PLANNING_FOLDER}/planning.ttl`]: planningTerms('plan:betMade a plan:KindOfFact .') },
      '- https://example.org/oce/planning#betMade is declared as a kind of fact, and has no home. Say with plan:isHomeOf which type of document is its home.',
    ],
  ])('is %s', async (_, change, line) => {
    const result = await validate(change);

    expect(result.exitCode).toBe(1);
    expect(result.errors).toContain(line);
  });

  it('is a case that names no rule there is', async () => {
    const result = await validate(caseOf('extra', breaks('weather'), {}));

    expect(result.exitCode).toBe(1);
    expect(result.errors.join('\n')).toContain('extra/case.json');
  });
});

describe('what could not be checked', () => {
  it.each([
    ['shapes', 'shapes/event.ttl'],
    ['queries/form', 'queries/form/'],
  ])('is an ontology with no rule in %s', async (folder, rules) => {
    const others = typeSafeEntries(FILES).filter(([file]) => !file.startsWith(inOntology(rules)));

    const result = await runValidateUsageEvents({
      argv: [],
      cwd: '/repo',
      fileSystem: treeOf({
        ...Object.fromEntries(others),
        [inOntology(`${folder}/.DS_Store`)]: '',
      }),
    });

    expect(result.exitCode).toBe(2);
    expect(result.errors.join('\n')).toContain('no-rule');
  });

  it.each([
    ['a shape that cannot be read', { [inOntology('shapes/event.ttl')]: 'rule:' }, 'bad-turtle'],
    ['a context that is none', { [inOntology('context.jsonld')]: '[]' }, 'bad-context'],
    [
      'a query that cannot be read, said before any event is',
      { [inOntology('queries/form/not-itself.rq')]: 'SELECT' },
      'not-itself',
    ],
    [
      'a file of homes that holds no rule',
      { [`${PLANNING_FOLDER}/shapes/homes.ttl`]: '' },
      'no-rule: There is no rule in .agent/ontologies/planning/shapes/homes.ttl',
    ],
    [
      'a file that is no rule',
      { [inOntology('queries/form/b.sparql')]: '' },
      'b.sparql is no rule',
    ],
    [
      'a file that is no part of a case',
      { [inOntology('cases/form/right/b.md')]: '' },
      'stray-file',
    ],
  ])('is %s', async (_, change, said) => {
    const result = await validate(change);

    expect(result.exitCode).toBe(2);
    expect(result.errors.join('\n')).toContain(said);
  });
});
