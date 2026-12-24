/**
 * An invented delivery plan and work plan, a small ontology of the terms that
 * they use, two rules as shapes, and one rule as a query that asks for the
 * time. All of it is text: no test reads a file.
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';

import type { OntologyFiles } from '../read-ontology.js';

const DELIVERY_PLAN = '11111111-1111-4111-8111-111111111111';
const WORK_PLAN = '22222222-2222-4222-8222-222222222222';
const PLAN = 'https://example.org/oce/planning#';

/** The fields that a test changes. Each has a value that breaks no rule. */
interface WorkPlanFields {
  readonly edgeKind?: string;
  readonly proofKind?: string;
  readonly takenAt?: string;
}

export const deliveryPlanText = `---
id: ${DELIVERY_PLAN}
type: DeliveryPlan
title: The terms
---

## Intent

One list of terms that every plan uses.
`;

export function workPlanText({
  edgeKind = 'ordering',
  proofKind = 'test',
  takenAt = '2026-01-01T09:00:00Z',
}: WorkPlanFields = {}): string {
  return `---
id: ${WORK_PLAN}
type: WorkPlan
title: Write the terms
serves: ${DELIVERY_PLAN}
criteria:
  - id: "#c1"
    text: The terms load
    proofs:
      - kind: ${proofKind}
        shows: They load
edges:
  - kind: ${edgeKind}
    plan: ${DELIVERY_PLAN}
taken_at: ${takenAt}
---

## Job

Write them.
`;
}

/** The two plans of a repository called `alpha`. */
export function plansOf(fields?: WorkPlanFields): readonly PlanText[] {
  return [
    { repository: 'alpha', path: 'delivery-plan.md', text: deliveryPlanText },
    { repository: 'alpha', path: 'work/work-plan.md', text: workPlanText(fields) },
  ];
}

const CONTEXT = {
  '@version': 1.1,
  id: '@id',
  type: '@type',
  DeliveryPlan: `${PLAN}DeliveryPlan`,
  WorkPlan: `${PLAN}WorkPlan`,
  title: `${PLAN}title`,
  serves: { '@id': `${PLAN}serves`, '@type': '@id' },
  criteria: {
    '@id': `${PLAN}hasCriterion`,
    '@context': {
      text: `${PLAN}text`,
      proofs: {
        '@id': `${PLAN}hasProof`,
        '@context': {
          kind: {
            '@id': `${PLAN}proofKind`,
            '@type': '@vocab',
            '@context': { test: `${PLAN}test`, reading: `${PLAN}reading` },
          },
          shows: `${PLAN}shows`,
        },
      },
    },
  },
  edges: {
    '@id': `${PLAN}hasEdge`,
    '@container': '@list',
    '@context': {
      kind: {
        '@id': `${PLAN}edgeKind`,
        '@type': '@vocab',
        '@context': { ordering: `${PLAN}ordering`, conflict: `${PLAN}conflict` },
      },
      plan: { '@id': `${PLAN}edgePlan`, '@type': '@id' },
    },
  },
  taken_at: { '@id': `${PLAN}takenAt`, '@type': 'http://www.w3.org/2001/XMLSchema#dateTime' },
  page: '@nest',
  lines: `${PLAN}lineCount`,
  characters: `${PLAN}characterCount`,
  page_heading: `${PLAN}pageHeading`,
  page_summary: `${PLAN}pageHasSummary`,
  held_in: {
    '@id': `${PLAN}heldIn`,
    '@type': '@id',
    '@context': { '@base': 'https://example.org/oce/repository/' },
  },
  empty: `${PLAN}empty`,
  digest: `${PLAN}digest`,
  Intent: `${PLAN}intent`,
  Job: `${PLAN}job`,
};

const PREFIXES = `
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix plan: <${PLAN}> .
@prefix ps: <https://example.org/oce/planning-shapes#> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
`;

/** A file of shapes, with the prefixes that every sample uses. */
export function shapesFile(path: string, shapes: string): { path: string; text: string } {
  return { path, text: `${PREFIXES}${shapes}` };
}

const TERMS = `${PREFIXES}
plan:WorkPlan a owl:Class .
plan:intent rdfs:label "Intent"@en ; rdfs:range plan:Section .
plan:job rdfs:label "Job"@en ; rdfs:range plan:Section .
`;

const EDGE_KIND = `
ps:edge-kind a sh:PropertyShape ;
  sh:targetSubjectsOf plan:hasEdge ;
  sh:path ( plan:hasEdge [ sh:zeroOrMorePath rdf:rest ] rdf:first ) ;
  sh:node [ sh:property [
    sh:path plan:edgeKind ; sh:minCount 1 ; sh:in ( plan:ordering plan:conflict ) ] ] ;
  sh:message "the kind of an edge is ordering or conflict" .
`;

const PROOF_KIND = `
ps:proof-kind a sh:PropertyShape ;
  sh:targetObjectsOf plan:hasProof ;
  sh:path plan:proofKind ; sh:minCount 1 ; sh:in ( plan:test plan:reading ) ;
  sh:message "the kind of a proof is test or reading" .
`;

const TAKEN_IN_THE_FUTURE = `
PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Warning AS ?severity) ("it is taken at a time that is still to come" AS ?message)
WHERE { ?subject plan:takenAt ?at . FILTER(?at > <urn:value:now>) }
`;

/** The ontology, with a file for each rule. */
export const ontologyFiles: OntologyFiles = {
  context: { path: 'context.jsonld', text: JSON.stringify({ '@context': CONTEXT }) },
  terms: [{ path: 'planning.ttl', text: TERMS }],
  shapes: [shapesFile('edges.ttl', EDGE_KIND), shapesFile('parts/proofs.ttl', PROOF_KIND)],
  ruleQueries: [{ path: 'taken-in-the-future.rq', text: TAKEN_IN_THE_FUTURE }],
};

/** A time after the sample work plan was taken. */
export const NOW = '2026-01-02T09:00:00Z';
