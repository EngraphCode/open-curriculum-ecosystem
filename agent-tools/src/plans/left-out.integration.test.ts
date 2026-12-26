/** Proves, from source and with both engines, that a rule can refuse by what was left out of a plan of main. */

import { loadFrontMatter, type PlanText } from '@oaknational/graph-ingest/front-matter';
import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { buildGraph, formsOf, readOntology } from './build-graph.js';
import { findFaults } from './check-plans.js';
import { NO_PLACES, NOW, ontologyFiles, plansOf } from './test-helpers/samples.js';
import { PLAN } from './vocabulary.js';

const AGREED_ID = '01900000-0000-7000-8000-0000000000a1';
const YES = `agreed:\n  id: ${AGREED_ID}\n  at: 2026-01-01T09:00:00Z\n`;

/** The context of the samples, with an agreement that is a part, and a state from a list. */
const context = {
  ...ontologyFiles.context,
  text: ontologyFiles.context.text.replace(
    '"Intent":',
    `"agreed":{"@id":"${PLAN}hasAgreement","@context":{"at":{"@id":"${PLAN}at","@type":"http://www.w3.org/2001/XMLSchema#dateTime"}}},
"state":{"@id":"${PLAN}state","@type":"@vocab","@context":{"written":"${PLAN}written","live":"${PLAN}live"}},"Intent":`,
  ),
};
const terms = [
  ...ontologyFiles.terms,
  {
    path: 'more.ttl',
    text: `@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix plan: <${PLAN}> .
plan:leftOut a owl:ObjectProperty .
plan:leftOutWord a owl:DatatypeProperty .
`,
  },
];

/** The work plan with more fields, beside the delivery plan that it serves. */
const plansWith = (more: string): readonly PlanText[] =>
  plansOf().map((plan) => ({
    ...plan,
    text: plan.text.replace('agreed_at:', `${more}agreed_at:`),
  }));

/** The files that a rule refuses, where main held some plans and today has others. */
async function refusedBy(
  body: string,
  plans: readonly PlanText[],
  main: readonly PlanText[],
): Promise<readonly string[]> {
  const text = `PREFIX plan: <${PLAN}> PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("found" AS ?message) WHERE { ${body} }`;
  const ontology = unwrap(
    readOntology({ ...ontologyFiles, context, terms, ruleQueries: [{ path: 'asked.rq', text }] }),
  );
  const held = unwrap(await loadFrontMatter(main, { ...formsOf(ontology), asFarAsItGoes: true }));
  const set = { repositories: ['alpha'], plans, records: [], main: [held] };
  const graph = unwrap(await buildGraph(set, ontology, NO_PLACES));
  return unwrap(await findFaults(graph, ontology, NOW)).map(({ place }) => place);
}

const WORK = ['alpha/work/work-plan.md'];

describe('a rule that asks what was left out of a plan of main', () => {
  const yesTakenOut = `{ GRAPH plan:onMain { ?subject plan:hasAgreement ?was } } UNION
    { GRAPH plan:onMain { ?subject plan:leftOut plan:hasAgreement } }
    ?subject plan:title ?title . FILTER NOT EXISTS { ?subject plan:hasAgreement ?is }`;

  it.each<[string, string, string, readonly string[]]>([
    ['had no id, and is gone', 'agreed:\n  at: 2026-01-01T09:00:00Z\n', '', WORK],
    ['was a single value, and is gone', 'agreed: 2026-01-01\n', '', WORK],
    ['had no id, and stands', 'agreed:\n  at: 2026-01-01T09:00:00Z\n', YES, []],
    ['was never there, beside a field of an older form', 'judged_by: a\n', '', []],
  ])('sees that a yes %s', async (_, before, now, refused) => {
    expect(await refusedBy(yesTakenOut, plansWith(now), plansWith(before))).toStrictEqual(refused);
  });

  /** The example of the ontology's README. */
  const mayHaveBeenTakenOut = `GRAPH plan:onMain {
      { ?subject plan:hasAgreement ?was }
      UNION { ?subject plan:leftOut plan:hasAgreement }
      UNION { ?subject plan:leftOutWord ?word } }
    ?subject a ?level . FILTER NOT EXISTS { ?subject plan:hasAgreement ?is }`;

  it.each<[string, string, string, readonly string[]]>([
    ['was read there', YES, '', WORK],
    ['is known there by its property alone', 'agreed: 2026-01-01\n', '', WORK],
    ['had another word there', 'yes_given: 2026-01-01\n', '', WORK],
    ['stands today', 'yes_given: 2026-01-01\n', YES, []],
    ['was never there', '', '', []],
  ])('finds, by all three ways to ask, a yes that %s', async (_, before, now, found) => {
    const refused = await refusedBy(mayHaveBeenTakenOut, plansWith(now), plansWith(before));

    expect([...new Set(refused)]).toStrictEqual(found);
  });

  const timeChanged = `GRAPH plan:onMain { ?subject plan:leftOut plan:at }
    ?subject plan:hasAgreement/plan:at ?is`;

  it.each<[string, string, readonly string[]]>([
    ['had no zone', YES.replace('00Z', '00'), WORK],
    ['was whole', YES, []],
  ])('sees that the time of a yes %s', async (_, before, refused) => {
    expect(await refusedBy(timeChanged, plansWith(YES), plansWith(before))).toStrictEqual(refused);
  });

  const stepNotAllowed = `?subject plan:state plan:written .
    { GRAPH plan:onMain { ?subject plan:state plan:live } } UNION
    { GRAPH plan:onMain { ?subject plan:leftOut plan:state } }`;

  it.each<[string, string, readonly string[]]>([
    ['a word that is no longer known', 'state: under way\n', WORK],
    ['a word from which the step is allowed', 'judged_by: a\nstate: written\n', []],
    ['none', 'judged_by: a\n', []],
  ])('sees a step from a state that was %s', async (_, before, refused) => {
    const today = plansWith('state: written\n');

    expect(await refusedBy(stepNotAllowed, today, plansWith(before))).toStrictEqual(refused);
  });

  const startedAndGone = `?subject a plan:DeliveryPlan .
    { GRAPH plan:onMain { ?gone plan:state plan:live } } UNION
    { GRAPH plan:onMain { ?gone plan:leftOut plan:state } }
    FILTER NOT EXISTS { ?gone plan:title ?is }`;

  it.each<[string, string, readonly string[]]>([
    ['may have started', 'state: under way\n', ['alpha/delivery-plan.md']],
    ['had not started', 'judged_by: a\nstate: written\n', []],
  ])('sees that a plan went that %s', async (_, before, refused) => {
    const today = plansOf().slice(0, 1);

    expect(await refusedBy(startedAndGone, today, plansWith(before))).toStrictEqual(refused);
  });

  it.each<[string, string, string]>([
    ['by its word, where it has no property', 'judged_by: a\n', '"judged_by"'],
    [
      'with the fields that it stood in',
      `agreed:\n  id: ${AGREED_ID}\n  by: a\n  at: 2026-01-01T09:00:00Z\n`,
      '"agreed.by"',
    ],
  ])('finds a field %s', async (_, before, word) => {
    const body = `GRAPH plan:onMain { ?subject plan:leftOutWord ${word} }`;

    expect(await refusedBy(body, plansOf(), plansWith(before))).toStrictEqual(WORK);
  });

  it('finds nothing of a page that is read as it was typed, nor of a plan of today', async () => {
    const html = plansOf().map((plan) => ({ ...plan, text: `${plan.text}\n<b>Old</b>\n` }));
    const anywhere = `{ ?subject plan:leftOut|plan:leftOutWord ?any } UNION
      { GRAPH plan:onMain { ?subject plan:leftOut|plan:leftOutWord ?any } }`;

    expect(await refusedBy(anywhere, plansOf(), html)).toStrictEqual([]);
  });
});
