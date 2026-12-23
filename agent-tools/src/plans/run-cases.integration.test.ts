/** Proves, from source and with both engines, that a case is held to what it says. */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import { runCases } from './run-cases.js';
import { NOW, ontologyFiles, plansOf, shapesFile } from './test-helpers/samples.js';

const ontology = unwrapOrThrow(readOntology(ontologyFiles));
const EMPTY = { repositories: [], plans: [] };
const WORK_PLAN = 'alpha/work/work-plan.md';
const PROOF = `${WORK_PLAN} [proofs]`;

/** What is said of one case: nothing, when it is accepted. */
async function mismatchesOf(
  expectation: unknown,
  fields?: Parameters<typeof plansOf>[0],
): Promise<readonly string[]> {
  const files = {
    name: 'a-case',
    expectation: JSON.stringify(expectation),
    repositories: ['alpha'],
    plans: plansOf(fields),
  };
  const results = unwrapOrThrow(await runCases({ cases: [files], base: EMPTY, ontology }));
  return results.flatMap(({ mismatches }) => mismatches);
}

const at = (severity: string, ...places: readonly string[]): object => ({ severity, places });
const breaks = (rules: object): object => ({ rows: [], now: NOW, breaks: rules });

describe('a case that says what its plans do', () => {
  it.each([
    [
      'breaks a rule on a nameless part',
      { proofKind: 'hope' },
      { 'proof-kind': at('error', PROOF) },
    ],
    [
      'breaks a rule on a member of a list',
      { edgeKind: 'maybe' },
      { 'edge-kind': at('error', WORK_PLAN) },
    ],
    [
      'breaks a rule that asks for the time',
      { takenAt: '2026-01-03T09:00:00Z' },
      { 'taken-in-the-future': at('warning', WORK_PLAN) },
    ],
    [
      'breaks two rules at once',
      { proofKind: 'hope', edgeKind: 'maybe' },
      { 'edge-kind': at('error', WORK_PLAN), 'proof-kind': at('error', PROOF) },
    ],
    [
      'has a value that the loader refuses',
      { proofKind: '""' },
      { 'bad-value': at('error', WORK_PLAN) },
    ],
  ])('is accepted when it %s', async (_, fields, rules) => {
    expect(await mismatchesOf(breaks(rules), fields)).toStrictEqual([]);
  });

  it('is accepted when it passes', async () => {
    expect(await mismatchesOf({ rows: [], now: NOW, passes: true })).toStrictEqual([]);
  });
});

describe('a case that says something else', () => {
  const found = `proof-kind (error) at ${PROOF}`;

  it.each([
    ['another rule', { 'edge-kind': at('error', WORK_PLAN) }, `edge-kind (error) at ${WORK_PLAN}`],
    [
      'another severity',
      { 'proof-kind': at('warning', PROOF) },
      `proof-kind (warning) at ${PROOF}`,
    ],
    [
      'the file of a nameless part without the field',
      { 'proof-kind': at('error', WORK_PLAN) },
      `proof-kind (error) at ${WORK_PLAN}`,
    ],
    [
      'another place',
      { 'proof-kind': at('error', 'alpha/delivery-plan.md') },
      'proof-kind (error) at alpha/delivery-plan.md',
    ],
  ])('is refused for %s, with both sides named', async (_, rules, wanted) => {
    expect(await mismatchesOf(breaks(rules), { proofKind: 'hope' })).toStrictEqual([
      `expected and not found: ${wanted}`,
      `found and not expected: ${found}`,
    ]);
  });

  it('is refused when it passes and a rule fires', async () => {
    const passes = { rows: [], now: NOW, passes: true };

    expect(await mismatchesOf(passes, { proofKind: 'hope' })).toStrictEqual([
      `found and not expected: ${found}`,
    ]);
  });

  it('is refused with the word of the context for a field that holds a part or a text', async () => {
    const shapes = shapesFile(
      'texts.ttl',
      `ps:no-text a sh:NodeShape ; sh:targetObjectsOf plan:text ; sh:nodeKind sh:IRI ;
        sh:message "it is no text" .
      ps:no-criterion a sh:NodeShape ; sh:targetObjectsOf plan:hasCriterion ;
        sh:nodeKind sh:Literal ; sh:message "it is a text" .`,
    );
    const texts = unwrapOrThrow(readOntology({ ...ontologyFiles, shapes: [shapes] }));
    const expectation = JSON.stringify(
      breaks({
        'no-text': at('error', `${WORK_PLAN} [text]`),
        'no-criterion': at('error', WORK_PLAN),
      }),
    );
    const cases = [{ name: 'a-case', repositories: ['alpha'], plans: plansOf(), expectation }];

    expect(await runCases({ cases, base: EMPTY, ontology: texts })).toMatchObject({
      value: [{ mismatches: [] }],
    });
  });

  it('is refused when a rule asks for the time and the case gives none', async () => {
    const [said] = await mismatchesOf({ rows: [], passes: true });

    expect(said).toMatch(/^unbound-value: .*taken-in-the-future/u);
  });

  it.each([
    ['a word it does not know', { rows: [], passes: true, pases: true }, 'pases'],
    ['"breaks" written wrongly', { rows: [], braks: {} }, 'braks'],
    ['no rows', { passes: true }, 'rows'],
    ['a wrong value of "passes"', { rows: [], passes: false }, 'passes'],
    ['both "passes" and "breaks"', { ...breaks({ a: at('error', 'b') }), passes: true }, 'passes'],
    ['neither a rule nor "passes"', { rows: [] }, 'breaks'],
    ['a list of no rules', { rows: [], breaks: {} }, 'breaks'],
    ['a rule with no place', { rows: [], breaks: { 'proof-kind': at('error') } }, 'places'],
    ['a time with no zone', { rows: [], now: '2026-01-02T09:00:00', passes: true }, 'now'],
  ])('is refused when it holds %s, with the key named', async (_, expectation, key) => {
    const [said = ''] = await mismatchesOf(expectation);

    expect(said).toMatch(/^a-case\/case\.json failed validation/u);
    expect(said).toContain(key);
  });

  it.each([
    ['a rule', '{ "rows": [], "breaks": { "one": {}, "two": {}, "one": {} } }', '"one"'],
    ['a word', '{ "rows": [], "passes": true, "rows": [1] }', '"rows"'],
  ])('is refused when it holds %s twice', async (_, expectation, key) => {
    const cases = [{ ...EMPTY, name: 'a-case', expectation }];
    const [result] = unwrapOrThrow(await runCases({ cases, base: EMPTY, ontology }));

    expect(result?.mismatches).toStrictEqual([`a-case/case.json holds the key ${key} twice`]);
  });
});

describe('a case over a base set', () => {
  const base = { repositories: ['alpha'], plans: plansOf({ proofKind: 'hope' }) };
  const own = { name: 'a-case', repositories: ['alpha'], plans: [] };
  const passes = { rows: [], now: NOW, passes: true };

  it.each([
    ['puts its own plan in the place of one', { ...own, plans: plansOf() }, passes],
    ['leaves one out', own, { ...passes, without: [WORK_PLAN] }],
  ])('%s', async (_, files, expectation) => {
    const cases = [{ ...files, expectation: JSON.stringify(expectation) }];

    expect(await runCases({ cases, base, ontology })).toMatchObject({
      ok: true,
      value: [{ name: 'a-case', mismatches: [] }],
    });
  });

  it('is refused when it leaves out a plan that is not there', async () => {
    const expectation = JSON.stringify({ ...passes, without: ['alpha/gone.md'] });
    const results = unwrapOrThrow(
      await runCases({ cases: [{ ...own, expectation }], base, ontology }),
    );

    expect(results[0]?.mismatches.join('\n')).toContain('alpha/gone.md');
  });

  it.each(['a/b', '..', 'alpha#x'])(
    'is refused when it adds a repository called %s',
    async (repository) => {
      const expectation = JSON.stringify({ ...passes, repositories: [repository] });
      const cases = [{ ...EMPTY, name: 'a-case', expectation }];
      const [result] = unwrapOrThrow(await runCases({ cases, base: EMPTY, ontology }));

      expect(result?.mismatches.join('\n')).toContain(`"${repository}" cannot name a repository`);
    },
  );

  it('adds a repository that holds no plan', async () => {
    const shapes = shapesFile(
      'vision.ttl',
      `ps:one-vision a sh:PropertyShape ; sh:targetClass plan:Repository ;
        sh:path plan:vision ; sh:minCount 1 ; sh:message "it has a vision" .`,
    );
    const visions = unwrapOrThrow(readOntology({ ...ontologyFiles, shapes: [shapes] }));
    const expectation = JSON.stringify({
      ...breaks({ 'one-vision': at('error', 'beta') }),
      repositories: ['beta'],
    });
    const cases = [{ ...EMPTY, name: 'a-case', expectation }];

    expect(await runCases({ cases, base: EMPTY, ontology: visions })).toMatchObject({
      value: [{ mismatches: [] }],
    });
  });
});

describe('what a case holds beside its plans', () => {
  const THEME = 'https://example.org/theme';
  const own = { ...EMPTY, name: 'a-case' };
  const shapes = shapesFile(
    'states.ttl',
    `ps:no-state a sh:NodeShape ; sh:targetSubjectsOf plan:state ; sh:nodeKind sh:Literal ;
      sh:message "it has no state" .`,
  );
  const states = unwrapOrThrow(readOntology({ ...ontologyFiles, shapes: [shapes] }));
  const extra = `<${THEME}> <https://example.org/oce/planning#state> "active" .`;
  const passes = JSON.stringify({ rows: [], now: NOW, passes: true });

  it('is data that the rules see, in that case alone', async () => {
    const rules = { 'no-state': at('error', `in no plan (${THEME})`) };
    const cases = [
      { ...own, extra, expectation: JSON.stringify(breaks(rules)) },
      { ...own, name: 'another', expectation: passes },
    ];
    const results = unwrapOrThrow(await runCases({ cases, base: EMPTY, ontology: states }));

    expect(results.map(({ mismatches }) => mismatches)).toStrictEqual([[], []]);
  });

  it('is refused by the name of the case when it is not Turtle', async () => {
    const cases = [{ ...own, extra: 'plan:', expectation: passes }];
    const [result] = unwrapOrThrow(await runCases({ cases, base: EMPTY, ontology }));

    expect(result?.mismatches).toStrictEqual([
      expect.stringMatching(/^bad-turtle: a-case\/extra\.ttl: /u),
    ]);
  });
});

describe('a rule whose query gives a row that it could not fill', () => {
  const text = `SELECT ?subject ?severity ?message WHERE {
    ?subject <https://example.org/oce/planning#takenAt> ?at .
    BIND(<http://www.w3.org/ns/shacl#Violation> AS ?severity) BIND(7 AS ?message) }`;
  const ruleQueries = [{ path: 'not-filled.rq', text }];
  const unfilled = unwrapOrThrow(readOntology({ ...ontologyFiles, shapes: [], ruleQueries }));

  it.each([
    ['names the rule', { rows: [], breaks: { 'not-filled': at('error', WORK_PLAN) } }],
    ['passes', { rows: [], passes: true }],
  ])('fails a case that %s', async (_, expectation) => {
    const files = {
      name: 'a-case',
      expectation: JSON.stringify(expectation),
      repositories: ['alpha'],
      plans: plansOf(),
    };
    const [result] = unwrapOrThrow(
      await runCases({ cases: [files], base: EMPTY, ontology: unfilled }),
    );

    expect(result?.mismatches).toContainEqual(
      expect.stringMatching(/^the query of the rule not-filled is at fault, and no plan: /u),
    );
  });
});

const resultOf = async (proofKind: string): Promise<unknown> => {
  const plans = plansOf({ proofKind });
  const expectation = JSON.stringify({ rows: [1, 2], now: NOW, passes: true });
  const cases = [{ name: 'a-case', repositories: ['alpha'], plans, expectation }];
  return unwrapOrThrow(await runCases({ cases, base: EMPTY, ontology }))[0];
};

describe('what a result says for the lists', () => {
  it('is the rows of the case, and each rule that it broke with its severity', async () => {
    expect(await resultOf('hope')).toMatchObject({
      rows: [1, 2],
      found: [{ rule: 'proof-kind', severity: 'error' }],
    });
  });

  it('is no rule where the loader refused a file, since its errors are on no list', async () => {
    expect(await resultOf('""')).toMatchObject({ rows: [1, 2], found: [] });
  });
});

it('refuses a run with no case', async () => {
  expect(await runCases({ cases: [], base: EMPTY, ontology })).toMatchObject({
    ok: false,
    error: { name: 'no-case' },
  });
});
