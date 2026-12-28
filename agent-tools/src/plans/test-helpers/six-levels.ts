/**
 * An invented plan of each level, from a job card up to a vision, and what the way up from the job card prints.
 * The initiative and the vision are in the older form, and the vision has nothing that stands for an impact.
 */

import { ONTOLOGY, ontologyTree } from './ontology-tree.js';
import { CONTEXT } from './samples.js';
import { PLAN } from '../vocabulary.js';

const IN = `/repo/${ONTOLOGY}`;

const context = {
  ...CONTEXT,
  Vision: `${PLAN}Vision`,
  Initiative: `${PLAN}Initiative`,
  StrategicPlan: `${PLAN}StrategicPlan`,
  JobCard: `${PLAN}JobCard`,
  estimate_minutes: `${PLAN}estimateMinutes`,
  Why: `${PLAN}why`,
  Impact: `${PLAN}impact`,
  'Who gains': `${PLAN}whoGains`,
  'For whom': `${PLAN}forWhom`,
  'The change wanted': `${PLAN}theChangeWanted`,
  'The vision': `${PLAN}theVision`,
};

const TERMS = `
plan:Vision a owl:Class ; rdfs:subClassOf plan:Plan ; rdfs:label "Vision" .
plan:Initiative a owl:Class ; rdfs:subClassOf plan:Plan ; rdfs:label "Initiative" .
plan:StrategicPlan a owl:Class ; rdfs:subClassOf plan:Plan ; rdfs:label "Strategic plan" .
plan:DeliveryPlan rdfs:label "Delivery plan" .
plan:WorkPlan rdfs:label "Work plan" .
plan:JobCard a owl:Class ; rdfs:subClassOf plan:Plan ; rdfs:label "Job card" .
plan:why rdfs:label "Why" ; rdfs:subPropertyOf plan:section .
plan:impact rdfs:label "Impact" ; rdfs:subPropertyOf plan:section .
plan:whoGains rdfs:label "Who gains" ; rdfs:subPropertyOf plan:section .
plan:forWhom rdfs:label "For whom" ; rdfs:subPropertyOf plan:section .
plan:theChangeWanted rdfs:label "The change wanted" ; rdfs:subPropertyOf plan:section .
plan:theVision rdfs:label "The vision" ; rdfs:subPropertyOf plan:section .
plan:Gain a owl:Class .
plan:hasGain a owl:ObjectProperty .
plan:gainNotRead a owl:DatatypeProperty .
plan:who a owl:DatatypeProperty .
plan:when a owl:DatatypeProperty .
plan:value a owl:DatatypeProperty .
plan:happened a owl:DatatypeProperty .
plan:notYet a owl:DatatypeProperty .
`;

const WAY_UP = `PREFIX plan: <${PLAN}>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT ?plan ?what ?text WHERE {
  { ?plan a ?level . ?level rdfs:subClassOf plan:Plan ; rdfs:label ?text . BIND("level" AS ?what) }
  UNION { ?plan a plan:Vision . BIND("isVision" AS ?what) BIND("true" AS ?text) }
  UNION { ?plan a plan:DeliveryPlan . BIND("jobs" AS ?what) BIND(3 AS ?text) }
  UNION { ?plan ?said ?text . VALUES (?said ?what) {
    (plan:summary "opening") (plan:estimateMinutes "minutes") (plan:why "Why") (plan:impact "Impact")
    (plan:whoGains "Who gains") (plan:forWhom "For whom") (plan:theVision "The vision")
    (plan:theChangeWanted "The change wanted") } }
}`;

/** The sample ontology with the terms of all six levels, and a query of what each plan says. */
export const sixLevelsOntology = {
  ...ontologyTree,
  [`${IN}/context.jsonld`]: JSON.stringify({ '@context': context }),
  [`${IN}/planning.ttl`]: (ontologyTree[`${IN}/planning.ttl`] ?? '') + TERMS,
  [`${IN}/queries/answers/way-up.rq`]: WAY_UP,
};

const idOf = (place: number): string => `01900000-0000-7000-8000-00000000020${String(place)}`;

/** The page of a plan that serves the one whose number is one less. */
const pageOf = (place: number, type: string, title: string, fields: string, text: string): string =>
  `---
id: ${idOf(place)}
type: ${type}
title: ${title}
${place === 1 ? '' : `serves: ${idOf(place - 1)}\n`}${fields}---

# ${title}

${text}
`;

/** The page of a plan that says its five under their headings. */
const fiveOf = (what: string): string => `The ${what} is made.

## Why

The ${what} is missed.

It was missed last year too.

## Who gains

- **A reader of the ${what}**
  - **When:** They look for the ${what}.
  - **Value:** Read the ${what}.
  - **Happened:** One looked in vain
    on Monday.

## Impact

The ${what} is talked about.`;

const VISION = pageOf(
  1,
  'Vision',
  'The street',
  '',
  'A street that shares.\n\n## The vision\n\nEverybody can borrow.',
);

/** Each plan, by its place in the tree. */
export const sixLevels = {
  '/plans/vision.md': VISION,
  '/plans/initiative.md': pageOf(
    2,
    'Initiative',
    'Borrow first',
    '',
    'Sheds are full.\n\n## The change wanted\n\nNobody buys twice.\n\n## For whom\n\nHouseholds with no shed.',
  ),
  '/plans/strategic.md': pageOf(3, 'StrategicPlan', 'First loans', '', fiveOf('loan')),
  '/plans/delivery.md': pageOf(4, 'DeliveryPlan', 'The shelf', '', fiveOf('shelf')),
  '/plans/job.md': pageOf(5, 'WorkPlan', 'The list', 'estimate_minutes: 8\n', fiveOf('list')),
  '/plans/card.md': pageOf(6, 'JobCard', 'The names', 'estimate_minutes: 2\n', fiveOf('name')),
};

/** How the five of such a page are printed. */
const printedFive = (what: string): readonly string[] => [
  '  Why:',
  `    The ${what} is missed.`,
  '',
  '    It was missed last year too.',
  '  Who, when and value:',
  `    - **A reader of the ${what}**`,
  `      - **When:** They look for the ${what}.`,
  `      - **Value:** Read the ${what}.`,
  '      - **Happened:** One looked in vain',
  '        on Monday.',
  '  Impact:',
  `    The ${what} is talked about.`,
];

const QUESTION =
  'If this were done and nothing else, what would change for the person whom it helps?';

/** What is printed above the job card, from its job up. */
const ABOVE = [
  '',
  'Above it: Work plan: The list (alpha/plans/job.md)',
  ...printedFive('list'),
  '',
  'Above it: Delivery plan: The shelf (alpha/plans/delivery.md)',
  ...printedFive('shelf'),
  '',
  'Above it: Strategic plan: First loans (alpha/plans/strategic.md)',
  ...printedFive('loan'),
  '',
  'Above it: Initiative: Borrow first (alpha/plans/initiative.md)',
  '  Why (older form, its opening paragraph):',
  '    Sheds are full.',
  '  Who, when and value (older form, under `For whom`):',
  '    Households with no shed.',
  '  Impact (older form, under `The change wanted`):',
  '    Nobody buys twice.',
  '',
  'Above it: Vision: The street (alpha/plans/vision.md)',
  '  Why (older form, its opening paragraph):',
  '    A street that shares.',
  '  Who, when and value (older form, under `The vision`):',
  '    Everybody can borrow.',
  '  Impact: Nobody has said.',
];

/** The whole print from the job card. */
export const PRINTED_WAY = [
  'Job card: The names (alpha/plans/card.md)',
  '  Size: 2 minutes, as estimated',
  '  What it is:',
  '    The name is made.',
  ...printedFive('name'),
  ...ABOVE,
  '',
  'Plans: 6. Their answers on why, who, when, value and impact: 30. In the older form: 9. Said by nobody: 1.',
  QUESTION,
];
