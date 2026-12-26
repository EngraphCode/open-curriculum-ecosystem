/** Proves, from source and with both engines, which faults the print puts under the one that they follow from. */

import { describe, expect, it } from 'vitest';

import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import { NOW } from './test-helpers/samples.js';
import { treeOf } from './test-helpers/tree.js';
import { PLAN } from './vocabulary.js';

const IN = `/repo/${ONTOLOGY}`;
const TERMS_FILE = `${IN}/planning.ttl`;
const CONTEXT_FILE = `${IN}/context.jsonld`;
const PREFIXES = `PREFIX plan: <${PLAN}>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
`;

const LEVELS = `
plan:DeliveryPlan rdfs:subClassOf plan:Plan .
plan:WorkPlan rdfs:subClassOf plan:Plan .
plan:serves rdfs:subPropertyOf plan:holds ; rdfs:range plan:Link .`;

const rule = (where: string, message: string): string => `${PREFIXES}
SELECT DISTINCT ?subject (sh:Violation AS ?severity) ("${message}" AS ?message)
WHERE { ?subject plan:readFrom ?repository . ${where} }`;

/** Three rules: a plan has a level, its work leads up to a delivery plan, and its title is not odd. */
const RULES = {
  'known.rq': rule(
    'FILTER NOT EXISTS { ?subject a/rdfs:subClassOf plan:Plan }',
    'The `type` is none',
  ),
  'leads-up.rq': rule(
    `?subject a plan:WorkPlan .
     FILTER NOT EXISTS { ?subject (plan:serves/plan:toPlan)+/a plan:DeliveryPlan }`,
    'It leads nowhere',
  ),
  'odd.rq': rule('?subject plan:title "Odd"', 'It is odd'),
};

const idOf = (digit: number): string => `01900000-0000-7000-8000-00000000000${String(digit)}`;

/** A plan of this number, which serves the plan of another. */
function planOf(digit: number, type: string, title: string, above?: number): string {
  const serves =
    above === undefined ? '' : `serves:\n  - id: ${idOf(digit + 4)}\n    plan: ${idOf(above)}\n`;
  return `---\nid: ${idOf(digit)}\ntype: ${type}\ntitle: ${title}\n${serves}---\n\n# ${title}\n\nIt is one.\n`;
}

const context: unknown = JSON.parse(ontologyTree[CONTEXT_FILE] ?? '');
const withLinks = JSON.stringify([context, {}])
  .replace(/^\[(.*),\{\}\]$/u, '$1')
  .replace(
    `"serves":{"@id":"${PLAN}serves","@type":"@id"}`,
    `"serves":{"@id":"${PLAN}serves","@context":{"plan":{"@id":"${PLAN}toPlan","@type":"@id"}}}`,
  );

async function errorsOf(...plans: readonly string[]): Promise<readonly string[]> {
  const files = {
    ...ontologyTree,
    '/.agent/plans/repositories.json': JSON.stringify({
      read_with: ['alpha'],
      left_to_another_check: [],
      not_real: [],
    }),
    [CONTEXT_FILE]: withLinks,
    [TERMS_FILE]: (ontologyTree[TERMS_FILE] ?? '') + LEVELS,
    ...Object.fromEntries(
      Object.entries(RULES).map(([name, text]) => [`${IN}/queries/rules/${name}`, text]),
    ),
    ...Object.fromEntries(plans.map((text, index) => [`/plans/${String(index)}.md`, text])),
  };
  const { output } = await runPlansCommand({
    argv: ['--root', 'alpha=/plans'],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    runGit: gitOver({ tops: ['/', '/repo/'], files }),
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
  });
  return output.slice(output.indexOf('') + 1);
}

describe('the faults that follow from another', () => {
  it('stand under it, though they stand in files that come first, and what does not stands apart', async () => {
    const errors = await errorsOf(
      planOf(1, 'WorkPlan', 'Odd', 2),
      planOf(2, 'WorkPlan', 'Two', 3),
      planOf(3, 'DeliverPlan', 'Three'),
    );

    expect(errors).toStrictEqual([
      'Errors (4)',
      '- Three (alpha/2.md): known: The `type` is none',
      '  Mend that first. What follows from it, and ends with it (2):',
      '  - Odd (alpha/0.md): leads-up: It leads nowhere',
      '  - Two (alpha/1.md): leads-up: It leads nowhere',
      '- Odd (alpha/0.md): odd: It is odd',
    ]);
  });

  it('are found where a plan serves nothing, through the plan under it', async () => {
    const errors = await errorsOf(
      planOf(1, 'WorkPlan', 'One', 2),
      planOf(2, 'WorkPlan', 'Two'),
      planOf(3, 'DeliveryPlan', 'Three'),
    );

    expect(errors).toStrictEqual([
      'Errors (2)',
      '- Two (alpha/1.md): leads-up: It leads nowhere',
      '  Mend that first. What follows from it, and ends with it (1):',
      '  - One (alpha/0.md): leads-up: It leads nowhere',
    ]);
  });

  it('are none where each has its own mend', async () => {
    const errors = await errorsOf(
      planOf(1, 'WorkPlan', 'Odd', 3),
      planOf(2, 'WorkPlan', 'Two'),
      planOf(3, 'DeliveryPlan', 'Odd'),
    );

    expect(errors).toStrictEqual([
      'Errors (3)',
      '- Odd (alpha/0.md): odd: It is odd',
      '- Two (alpha/1.md): leads-up: It leads nowhere',
      '- Odd (alpha/2.md): odd: It is odd',
    ]);
  });
});
