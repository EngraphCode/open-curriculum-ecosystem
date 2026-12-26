/** Proves, from source and with both engines, that a rule finds what main held where it asks for it, and nowhere else. */

import type { Quad } from '@oaknational/graph-core/term';
import { loadFrontMatter, type PlanText } from '@oaknational/graph-ingest/front-matter';
import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  buildGraph,
  formsOf,
  readOntology,
  type PlanningGraph,
  type PlanningOntology,
} from './build-graph.js';
import { findFaults } from './check-plans.js';
import type { OntologyFiles } from './read-ontology.js';
import {
  CRITERION,
  NO_PLACES,
  NOW,
  ontologyFiles,
  plansOf,
  WORK_PLAN,
} from './test-helpers/samples.js';
import { ON_MAIN, PLAN, PLAN_BASE, PLANNING } from './vocabulary.js';

const PREFIXES = `PREFIX plan: <${PLAN}>\n`;
const MORE_TERMS = `
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix plan: <${PLAN}> .
plan:serves a owl:ObjectProperty .
plan:carries a owl:ObjectProperty .
plan:MarkOfPart a owl:Class .
plan:markOf a owl:ObjectProperty .
plan:textMark a owl:DatatypeProperty .
plan:agreementMark a owl:DatatypeProperty .
plan:outlineMark a owl:DatatypeProperty .
`;
const relation = {
  path: 'queries/relations/carries.rq',
  text: `${PREFIXES}CONSTRUCT { ?above plan:carries ?below } WHERE { ?below plan:serves ?above }`,
};
const withQuery = (body: string): Pick<OntologyFiles, 'ruleQueries'> => ({
  ruleQueries: [
    {
      path: 'asked.rq',
      text: `${PREFIXES}PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("found" AS ?message) WHERE { ${body} }`,
    },
  ],
});

const ontologyWith = (changes: Partial<OntologyFiles> = {}): PlanningOntology =>
  unwrap(
    readOntology({
      ...ontologyFiles,
      terms: [...ontologyFiles.terms, { path: 'more.ttl', text: MORE_TERMS }],
      versioned: [...ontologyFiles.versioned, relation],
      ...changes,
    }),
  );

/** The graph of plans, with those that main held. */
async function graphOf(
  plans: readonly PlanText[],
  main: readonly PlanText[],
  ontology: PlanningOntology = ontologyWith(),
): Promise<PlanningGraph> {
  const read = unwrap(await loadFrontMatter(main, { ...formsOf(ontology), asFarAsItGoes: true }));
  return unwrap(
    await buildGraph(
      { repositories: ['alpha'], plans, records: [], main: [read] },
      ontology,
      NO_PLACES,
    ),
  );
}

/** The plans that a rule finds, where main held some and today has others. */
async function foundBy(
  body: string,
  plans: readonly PlanText[],
  main: readonly PlanText[],
): Promise<readonly string[]> {
  const ontology = ontologyWith(withQuery(body));
  const graph = await graphOf(plans, main, ontology);
  return unwrap(await findFaults(graph, ontology, NOW)).map(
    ({ rule, place }) => `${rule} ${place}`,
  );
}

const retitled = plansOf().map((plan) => ({
  ...plan,
  text: plan.text.replace('title: Write the terms', 'title: Read the terms'),
}));

/** What is said of where a file lies, and which id it had. */
const OF_THE_FILE = new Set(['readFrom', 'filePath', 'idBefore'].map((name) => PLAN + name));
/** The statements about plans and their parts, and about what names one, in words. */
const saidIn = (quads: readonly Quad[]): ReadonlySet<string> =>
  new Set(
    quads
      .filter(({ subject, object }) =>
        [subject.value, object.value].some((value) => value.startsWith(PLAN_BASE)),
      )
      .filter(
        ({ subject, predicate }) => subject.value !== PLANNING && !OF_THE_FILE.has(predicate.value),
      )
      .map(({ subject, predicate, object }) =>
        [subject, predicate, object].map(({ value }) => value).join(' '),
      ),
  );

/** The mark of each text, with the name that it stands under. */
const marks = (quads: readonly Quad[]): readonly string[] =>
  quads
    .filter(({ predicate }) => predicate.value === `${PLAN}textMark`)
    .map(({ subject, object }) => `${subject.value} ${object.value}`)
    .toSorted((a, b) => (a < b ? -1 : 1));

describe('what main held', () => {
  it('is, of a plan that has not changed, all that is said of it today', async () => {
    const elsewhere = plansOf().map((plan) => ({ ...plan, path: `moved/${plan.path}` }));
    const { quads, onMain } = await graphOf(plansOf(), elsewhere);
    const said = saidIn(onMain);

    expect(said).toStrictEqual(saidIn(quads));
    expect([...said]).toEqual(
      expect.arrayContaining([
        expect.stringContaining(`${CRITERION} http://www.w3.org/1999/02/22-rdf-syntax-ns#type`),
        expect.stringContaining(`${PLAN}carries`),
        expect.stringContaining(`${PLAN}markOf`),
      ]),
    );
  });

  it('has the marks of each plan under names that are the same today', async () => {
    const [first, second] = plansOf();
    const { quads, onMain } = await graphOf(
      plansOf(),
      [second, first].flatMap((plan) => plan ?? []),
    );

    expect(marks(onMain)).toStrictEqual(marks(quads));
    expect(marks(onMain).length).toBeGreaterThan(2);
  });

  it('is found by a rule that asks for it, and compared with today', async () => {
    const body =
      '?subject plan:title ?is . GRAPH plan:onMain { ?subject plan:title ?was } FILTER(?is != ?was)';

    expect(await foundBy(body, retitled, plansOf())).toStrictEqual([
      'asked alpha/work/work-plan.md',
    ]);
    expect(await foundBy(body, plansOf(), plansOf())).toStrictEqual([]);
  });

  it('has marks that a rule compares with those of today', async () => {
    const body =
      '?marks plan:markOf ?subject ; plan:textMark ?is . GRAPH plan:onMain { ?marks plan:textMark ?was } FILTER(?is != ?was)';

    expect(await foundBy(body, retitled, plansOf())).toStrictEqual([
      'asked alpha/work/work-plan.md',
    ]);
    expect(await foundBy(body, plansOf(), plansOf())).toStrictEqual([]);
  });

  it('is found where today has nothing of it', async () => {
    const body =
      '?known a plan:DeliveryPlan . GRAPH plan:onMain { ?gone plan:title ?was } FILTER NOT EXISTS { ?gone plan:title ?is } BIND(?known AS ?subject)';

    expect(await foundBy(body, plansOf().slice(0, 1), plansOf())).toHaveLength(1);
  });

  it('is seen by no shape and no rule that does not ask for it', async () => {
    const wrong = plansOf({ proofKind: 'reading', agreedAt: '2027-01-01T09:00:00Z' });
    const ontology = ontologyWith();
    const today = await graphOf(plansOf(), wrong, ontology);
    const alone = await graphOf(plansOf(), [], ontology);

    expect(unwrap(await findFaults(today, ontology, NOW))).toStrictEqual([]);
    expect(today.quads).toStrictEqual(alone.quads);
    expect(
      await foundBy('?subject plan:title "Write the terms"', retitled, plansOf()),
    ).toStrictEqual([]);
  });

  it.each(['onMain: a', '"@graph": a', 'plan:onMain: a', `${ON_MAIN}: a`])(
    'cannot be typed in front matter, as %s',
    async (field) => {
      const plans = plansOf().map((plan) => ({
        ...plan,
        text: plan.text.replace('title:', `${field}\ntitle:`),
      }));
      const ontology = ontologyWith();

      expect((await loadFrontMatter(plans, formsOf(ontology))).ok).toBe(false);
    },
  );

  it('is not added to by a plan that links to the graph itself', async () => {
    const plans = plansOf().map((plan) => ({
      ...plan,
      text: plan.text.replace(/^serves: .*$/mu, `serves: ${ON_MAIN}`),
    }));

    expect((await graphOf(plans, [])).onMain).toStrictEqual([]);
    expect(await foundBy('GRAPH plan:onMain { ?subject ?any ?thing }', plans, [])).toStrictEqual(
      [],
    );
  });

  it('is named among what waits for a term, where the ontology has none for it', async () => {
    const terms = ontologyFiles.terms.map(({ path, text }) => ({
      path,
      text: text.replace(/^plan:onMain .*$/mu, ''),
    }));
    const versioned = ontologyFiles.versioned;
    const without = await graphOf(plansOf(), plansOf(), ontologyWith({ terms, versioned }));

    expect(without.onMain).toStrictEqual([]);
    expect(without.withoutTerm).toEqual(
      expect.arrayContaining(['onMain', 'MarkOfPart', 'textMark']),
    );
  });

  it('names the terms that its marks wait for', async () => {
    const { terms, versioned } = ontologyFiles;
    const graph = await graphOf([], plansOf(), ontologyWith({ terms, versioned }));

    expect(graph.withoutTerm).toEqual(expect.arrayContaining(['MarkOfPart', 'markOf', 'textMark']));
    expect(graph.onMain.some(({ subject }) => subject.value === PLAN_BASE + WORK_PLAN)).toBe(true);
  });
});
