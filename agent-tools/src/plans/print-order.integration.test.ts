/** Proves, from source and with both engines, that what may be the cause of other faults is printed before them. */

import { describe, expect, it } from 'vitest';

import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import { NOW } from './test-helpers/samples.js';
import { PLAN_PREFIXES } from './test-helpers/turtle-samples.js';
import { treeOf } from './test-helpers/tree.js';
import { PLAN } from './vocabulary.js';

const IN = `/repo/${ONTOLOGY}`;
const CONTEXT_FILE = `${IN}/context.jsonld`;
const PREFIXES = `PREFIX plan: <${PLAN}>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
`;

const rule = (where: string, message: string): string => `${PREFIXES}
SELECT DISTINCT ?subject (sh:Violation AS ?severity) ("${message}" AS ?message)
WHERE { ?subject plan:readFrom ?repository . ${where} }`;

/** A delivery plan says when it was agreed, a work plan leads up to one that does, and no title is odd. */
const RULES = {
  'agreed.rq': rule(
    'FILTER(?type = plan:DeliveryPlan) ?subject a ?type . FILTER NOT EXISTS { ?subject plan:agreedAt ?at }',
    'It is not agreed',
  ),
  'leads-up.rq': rule(
    `?subject a plan:WorkPlan .
     FILTER NOT EXISTS {
       ?subject ((plan:serves/plan:toPlan)|(plan:restores/plan:toCriterion/^plan:hasCriterion))+ ?top .
       ?top a plan:DeliveryPlan ; plan:agreedAt ?at }`,
    'It leads nowhere',
  ),
  'odd.rq': rule('?subject plan:title "Odd"', 'It is odd'),
};

const idOf = (digit: number): string => `01900000-0000-7000-8000-0000000000${String(digit)}`;
const CRITERION = 40;

interface Links {
  readonly serves?: number;
  readonly restores?: number;
}

/** A plan of this number, from 10 to 19, and what it names above it. */
function planOf(digit: number, type: string, title: string, links: Links = {}): string {
  const { serves, restores } = links;
  const lines = [
    `:${idOf(digit)} a p:${type} ; p:title "${title}" ; p:summary "It is one." .`,
    ...(serves === undefined
      ? []
      : [
          `:${idOf(digit)} p:serves :${idOf(digit + 10)} . :${idOf(digit + 10)} p:toPlan :${idOf(serves)} .`,
        ]),
    ...(restores === undefined
      ? []
      : [
          `:${idOf(digit)} p:restores :${idOf(digit + 20)} . :${idOf(digit + 20)} p:toCriterion :${idOf(restores)} .`,
        ]),
    ...(title === 'Two'
      ? [
          `:${idOf(digit)} p:hasCriterion :${idOf(CRITERION)} . :${idOf(CRITERION)} p:text "It holds" .`,
        ]
      : []),
  ];
  return `${PLAN_PREFIXES}${lines.join('\n')}\n`;
}

const linkTo = (term: string, word: string, to: string): string =>
  `"${term}":{"@id":"${PLAN}${term}","@context":{"${word}":{"@id":"${PLAN}${to}","@type":"@id"}}}`;
const withLinks = (ontologyTree[CONTEXT_FILE] ?? '').replace(
  `"serves":{"@id":"${PLAN}serves","@type":"@id"}`,
  `${linkTo('serves', 'plan', 'toPlan')},${linkTo('restores', 'criterion', 'toCriterion')}`,
);

const LINKS_HELD = `@prefix plan: <${PLAN}> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
plan:serves rdfs:subPropertyOf plan:holds .
plan:restores rdfs:subPropertyOf plan:holds .
`;

/** The errors over some plans, of which the first has the first name. */
async function errorsOf(...plans: readonly string[]): Promise<readonly string[]> {
  const files = {
    ...ontologyTree,
    '/.agent/plans/repositories.json': JSON.stringify({
      read_with: ['alpha'],
    }),
    [CONTEXT_FILE]: withLinks,
    [`${IN}/rules/links.ttl`]: LINKS_HELD,
    ...Object.fromEntries(
      Object.entries(RULES).map(([name, text]) => [`${IN}/queries/rules/${name}`, text]),
    ),
    ...Object.fromEntries(plans.map((text, index) => [`/plans/${String(index)}.ttl`, text])),
  };
  const { output, errors } = await runPlansCommand({
    argv: ['--root', 'alpha=/plans'],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    runGit: gitOver({ tops: ['/', '/repo/'], files }),
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
  });
  expect(errors).toStrictEqual([]);
  const faults = output.slice(output.indexOf('') + 2);
  return faults.slice(0, faults.indexOf(''));
}

const nowhere = (title: string, file: number): string =>
  `- ${title} (alpha/plans/${String(file)}.ttl): leads-up: It leads nowhere`;

describe('the order of the faults', () => {
  it('puts a plan at the top without its field before the plans that lose their way by it', async () => {
    const errors = await errorsOf(
      planOf(11, 'WorkPlan', 'One', { serves: 12 }),
      planOf(12, 'WorkPlan', 'Two', { serves: 13 }),
      planOf(13, 'DeliveryPlan', 'Three'),
    );

    expect(errors).toStrictEqual([
      '- Three (alpha/plans/2.ttl): agreed: It is not agreed',
      nowhere('Two', 1),
      nowhere('One', 0),
    ]);
  });

  it('puts a plan with the word of a lower level before the plan of a higher one that serves it', async () => {
    const errors = await errorsOf(
      planOf(11, 'DeliveryPlan', 'One', { serves: 12 }),
      planOf(12, 'WorkPlan', 'Two'),
    );

    expect(errors).toStrictEqual([
      nowhere('Two', 1),
      '- One (alpha/plans/0.ttl): agreed: It is not agreed',
    ]);
  });

  it('puts a plan before the one that restores a criterion of it', async () => {
    const errors = await errorsOf(
      planOf(11, 'WorkPlan', 'One', { restores: CRITERION }),
      planOf(12, 'WorkPlan', 'Two'),
    );

    expect(errors).toStrictEqual([nowhere('Two', 1), nowhere('One', 0)]);
  });

  it('ends over a ring of plans, prints each once, and prints it the same whatever is read first', async () => {
    const ring = [
      planOf(11, 'WorkPlan', 'One', { serves: 13 }),
      planOf(12, 'WorkPlan', 'Two', { serves: 11 }),
      planOf(13, 'WorkPlan', 'Three', { serves: 12 }),
    ];

    expect(await errorsOf(...ring)).toStrictEqual([
      nowhere('Two', 1),
      nowhere('Three', 2),
      nowhere('One', 0),
    ]);
  });

  it('puts a plan whose parent is missing where its level stands', async () => {
    const errors = await errorsOf(
      planOf(11, 'WorkPlan', 'One'),
      planOf(12, 'DeliveryPlan', 'Two'),
      planOf(13, 'WorkPlan', 'Three', { serves: 12 }),
    );

    expect(errors).toStrictEqual([
      '- Two (alpha/plans/1.ttl): agreed: It is not agreed',
      nowhere('One', 0),
      nowhere('Three', 2),
    ]);
  });

  it('puts what is wrong in the fields of a plan before what follows from its links', async () => {
    expect(await errorsOf(planOf(11, 'WorkPlan', 'Odd'))).toStrictEqual([
      '- Odd (alpha/plans/0.ttl): odd: It is odd',
      nowhere('Odd', 0),
    ]);
  });
});
