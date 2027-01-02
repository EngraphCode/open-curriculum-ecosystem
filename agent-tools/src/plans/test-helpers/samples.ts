/**
 * An invented delivery plan and work plan, a small ontology of the terms that
 * they use, one rule as a shape, and one rule as a query that asks for the
 * time. All of it is text: no test reads a file.
 */

import type { PlanText } from '@oaknational/graph-ingest/front-matter';

import type { PlaceFinder } from '../find-places.js';
import type { OntologyFiles } from '../read-ontology.js';
import { PLAN, PLANNING, RULE_BASE } from '../vocabulary.js';

export const DELIVERY_PLAN = '01900000-0000-7000-8000-000000000001';
export const WORK_PLAN = '01900000-0000-7000-8000-000000000002';
export const CRITERION = '01900000-0000-7000-8000-000000000003';
export const PROOF = '01900000-0000-7000-8000-000000000004';

/** The fields that a test changes. Each has a value that breaks no rule. */
export interface WorkPlanFields {
  readonly proofKind?: string;
  readonly agreedAt?: string;
}

export const deliveryPlanText = `---
id: ${DELIVERY_PLAN}
type: DeliveryPlan
title: The terms
---

# The terms

One list of terms that every plan uses.

## Intent

They agree.
`;

export function workPlanText({
  proofKind = 'test',
  agreedAt = '2026-01-01T09:00:00Z',
}: WorkPlanFields = {}): string {
  return `---
id: ${WORK_PLAN}
type: WorkPlan
title: Write the terms
serves: ${DELIVERY_PLAN}
criteria:
  - id: ${CRITERION}
    text: The terms load
    proofs:
      - id: ${PROOF}
        kind: ${proofKind}
agreed_at: ${agreedAt}
---

# Write the terms

They are written down.
`;
}

/** The two plans of a repository called `alpha`. */
export function plansOf(fields?: WorkPlanFields): readonly PlanText[] {
  return [
    { repository: 'alpha', path: 'delivery-plan.md', text: deliveryPlanText },
    { repository: 'alpha', path: 'work/work-plan.md', text: workPlanText(fields) },
  ];
}

/** The words for what the loader itself adds to a plan. */
export const LOADER_WORDS = {
  id: '@id',
  type: '@type',
  page: '@nest',
  lines: `${PLAN}lineCount`,
  characters: `${PLAN}characterCount`,
  page_heading: `${PLAN}pageHeading`,
  page_summary: `${PLAN}summary`,
  front_matter_characters: `${PLAN}frontMatterCount`,
  front_matter_comments: `${PLAN}frontMatterCommentCount`,
  ticked_boxes: `${PLAN}tickedBoxCount`,
  left_empty: `${PLAN}leftEmpty`,
  id_before: `${PLAN}idBefore`,
  read_from: `${PLAN}readFrom`,
  file_path: `${PLAN}filePath`,
};

const CONTEXT = {
  '@version': 1.1,
  ...LOADER_WORDS,
  DeliveryPlan: `${PLAN}DeliveryPlan`,
  WorkPlan: `${PLAN}WorkPlan`,
  Request: `${PLAN}Request`,
  DecisionRecord: `${PLAN}DecisionRecord`,
  ThingInUse: `${PLAN}ThingInUse`,
  title: `${PLAN}title`,
  version: `${PLAN}hasVersion`,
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
        },
      },
    },
  },
  wordings: {
    '@id': `${PLAN}hasWording`,
    '@context': {
      at: { '@id': `${PLAN}saidAt`, '@type': 'http://www.w3.org/2001/XMLSchema#dateTime' },
      on: { '@id': `${PLAN}saidOn`, '@type': 'http://www.w3.org/2001/XMLSchema#date' },
      text: `${PLAN}text`,
    },
  },
  standing: {
    '@id': `${PLAN}standing`,
    '@type': '@vocab',
    '@context': {
      open: `${PLAN}requestOpen`,
      settled: `${PLAN}requestSettled`,
      'holds for all work': `${PLAN}requestForAllWork`,
    },
  },
  replaced_by: { '@id': `${PLAN}replacedBy`, '@type': '@id' },
  agreed_at: { '@id': `${PLAN}agreedAt`, '@type': 'http://www.w3.org/2001/XMLSchema#dateTime' },
  Intent: `${PLAN}intent`,
};

const PREFIXES = `
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix plan: <${PLAN}> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix rule: <${RULE_BASE}> .
@prefix sd: <http://www.w3.org/ns/sparql-service-description#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
`;

/** A file of shapes, with the prefixes that every sample uses. */
export function shapesFile(path: string, shapes: string): { path: string; text: string } {
  return { path, text: `${PREFIXES}${shapes}` };
}

const TERMS = `${PREFIXES}
<${PLANNING}> a owl:Ontology .
plan:DeliveryPlan a owl:Class ; rdfs:subClassOf plan:Plan .
plan:WorkPlan a owl:Class ; rdfs:subClassOf plan:Plan .
plan:Request a owl:Class .
plan:DecisionRecord a owl:Class .
plan:ThingInUse a owl:Class .
plan:requestOpen rdfs:label "open" .
plan:requestSettled rdfs:label "settled" .
plan:requestForAllWork rdfs:label "holds for all work" .
plan:readsRepository a owl:DatatypeProperty .
plan:readsFilesOf a owl:DatatypeProperty .
plan:readsRequestsOf a owl:DatatypeProperty .
plan:readsPlansIn a owl:DatatypeProperty .
plan:RepositoryList a owl:Class .
plan:listOf a owl:DatatypeProperty .
plan:readWith a owl:DatatypeProperty .
plan:Place a owl:Class .
plan:placeName a owl:DatatypeProperty .
plan:placeKey a owl:DatatypeProperty .
plan:foundAs a owl:DatatypeProperty .
plan:fileOf a owl:ObjectProperty .
plan:PlaceFault a owl:Class .
plan:faultOf a owl:ObjectProperty .
plan:faultIn a owl:ObjectProperty .
plan:placeFault a owl:DatatypeProperty .
plan:MarkOfPart a owl:Class .
plan:markOf a owl:ObjectProperty .
plan:textMark a owl:DatatypeProperty .
plan:agreementMark a owl:DatatypeProperty .
plan:outlineMark a owl:DatatypeProperty .
plan:leftOut a owl:ObjectProperty .
plan:leftOutWord a owl:DatatypeProperty .
plan:outsideAgreement a owl:DatatypeProperty .
plan:state plan:outsideAgreement true .
plan:onMain a sd:Graph .
plan:intent rdfs:label "Intent"@en ; rdfs:subPropertyOf plan:section .
plan:hasCriterion plan:onlyInPlans true ; rdfs:subPropertyOf plan:holds ; rdfs:range plan:Criterion .
plan:hasProof rdfs:subPropertyOf plan:holds .
`;

const VERSION = `${PREFIXES}
<${PLANNING}> owl:versionIRI <${PLANNING}/version/none> .
`;

/** What is said of the rule that is a query. */
const FAMILY = `${PREFIXES}
rule:agreed-later rdfs:comment "Compares the time of each agreement with the present." .
`;

const PROOF_KIND = `
rule:proof-kind a sh:PropertyShape ;
  sh:targetObjectsOf plan:hasProof ;
  sh:path plan:proofKind ; sh:in ( plan:test ) ;
  sh:message "the kind of a proof is test" .
`;

const AGREED_LATER = `
PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("it is agreed at a time that is still to come" AS ?message)
WHERE { ?subject plan:agreedAt ?at . FILTER(?at > <urn:value:now>) }
`;

const context = { path: 'context.jsonld', text: JSON.stringify({ '@context': CONTEXT }) };
const terms = [
  { path: 'planning.ttl', text: TERMS },
  { path: 'borrowed-terms.ttl', text: '' },
  { path: 'states-meant.ttl', text: '' },
  { path: 'version.ttl', text: VERSION },
  { path: 'rules/agreed.ttl', text: FAMILY },
];
const shapes = [shapesFile('parts/proofs.ttl', PROOF_KIND)];
const ruleQueries = [{ path: 'agreed-later.rq', text: AGREED_LATER }];

/** The ontology, with a file for each rule. */
export const ontologyFiles: OntologyFiles = {
  context,
  terms,
  themes: [],
  answerQueries: [],
  shapes,
  ruleQueries,
  versioned: [context, ...terms, ...shapes, ...ruleQueries],
};

/** A time after the sample work plan was agreed. */
export const NOW = '2026-01-02T09:00:00Z';

/** A finder for plans that name no place. */
export const NO_PLACES: PlaceFinder = {
  repositories: [],
  isThere: async () => false,
  wasThere: () => false,
  plansAt: async () => [],
};
