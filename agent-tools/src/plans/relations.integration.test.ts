/** Proves, from source and over a tree in memory, that a derived relation reaches the rules, and which one ends the command. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import { deliveryPlanText, NOW, workPlanText } from './test-helpers/samples.js';
import { treeOf } from './test-helpers/tree.js';
import { PLAN } from './vocabulary.js';

const IN = `/repo/${ONTOLOGY}`;
const PREFIX = `PREFIX plan: <${PLAN}>\n`;

/** The invented relation, of a plan to each that serves it, and a rule that reads it. */
const RELATION = `${PREFIX}CONSTRUCT { ?above plan:carries ?below } WHERE { ?below plan:serves ?above }`;
const CARRIES_NONE = `${PREFIX}PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("it carries another" AS ?message)
WHERE { ?subject plan:carries ?below }`;
const DECLARED = `
plan:serves a owl:ObjectProperty .
plan:carries a owl:ObjectProperty .
plan:title a owl:DatatypeProperty .`;

const TERMS_FILE = `${IN}/planning.ttl`;

const files = {
  ...ontologyTree,
  [TERMS_FILE]: (ontologyTree[TERMS_FILE] ?? '') + DECLARED,
  [`${IN}/queries/rules/carries-none.rq`]: CARRIES_NONE,
  '/.agent/plans/repositories.json': JSON.stringify({
    read_with: ['alpha'],
    left_to_another_check: [],
    not_real: [],
  }),
  '/plans/delivery-plan.md': deliveryPlanText,
  '/plans/work-plan.md': workPlanText(),
};

async function run(
  relations: Readonly<Record<string, string>>,
  ...argv: readonly string[]
): Promise<CommandResult> {
  const own = Object.fromEntries(
    Object.entries(relations).map(([name, text]) => [`${IN}/queries/relations/${name}`, text]),
  );
  const all = { ...files, ...own };
  return runPlansCommand({
    argv: argv.length === 0 ? ['--root', 'alpha=/plans'] : argv,
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    runGit: gitOver({ tops: ['/', '/repo/'], files: all }),
    fileSystem: { ...treeOf(all), writeFile: async () => undefined },
  });
}

describe('a derived relation', () => {
  it('stands in the graph that the rules read', async () => {
    expect((await run({})).exitCode).toBe(0);

    const { exitCode, output } = await run({ 'carries.rq': RELATION });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(/alpha\/delivery-plan\.md.*it carries another/u);
  });

  it('is part of what the version of the ontology is of', async () => {
    const some: readonly Readonly<Record<string, string>>[] = [
      {},
      { 'carries.rq': RELATION },
      { 'carries.rq': `${RELATION} # changed` },
    ];
    const versions = await Promise.all(
      some.map(async (relations) => (await run(relations, '--stamp-ontology')).output.join()),
    );

    expect(new Set(versions).size).toBe(3);
  });

  it.each([
    [
      'asks for a term that the vocabulary does not have',
      { 'carries.rq': RELATION.replace('plan:serves', 'plan:servs') },
      /^term-not-declared: The relation carries\.rq: .*#servs/u,
    ],
    [
      'asks for such a term of what main held',
      {
        'carries.rq': RELATION.replace(
          '?below plan:serves ?above',
          'GRAPH plan:onMain { ?below plan:servs ?above }',
        ),
      },
      /^term-not-declared: .*#servs/u,
    ],
    [
      'misspells the graph of what main held',
      {
        'carries.rq': RELATION.replace(
          '?below plan:serves ?above',
          'GRAPH plan:onMian { ?below plan:serves ?above }',
        ),
      },
      /^term-not-declared: .*#onMian/u,
    ],
    [
      'asks for a term of another vocabulary that the ontology does not use',
      { 'carries.rq': RELATION.replace('plan:serves', '<https://example.org/serves>') },
      /^term-not-declared: .*example\.org\/serves/u,
    ],
    [
      'makes a term that the vocabulary does not have',
      { 'carries.rq': RELATION.replace('plan:carries', 'plan:caries') },
      /^term-not-declared: .*#caries/u,
    ],
    [
      'makes what is declared to hold a text',
      { 'carries.rq': RELATION.replace('plan:carries', 'plan:title') },
      /^term-not-declared: .*#title/u,
    ],
    [
      'asks for what another makes',
      {
        'a.rq': `${PREFIX}CONSTRUCT { ?a plan:serves ?b } WHERE { ?b plan:carries ?a }`,
        'carries.rq': RELATION,
      },
      /^relation-feeds-relation: The relation a\.rq /u,
    ],
    [
      'cannot be read',
      { 'carries.rq': RELATION.replace(/\}$/u, '') },
      /^engine-failed: The relation carries\.rq: /u,
    ],
    [
      'gives an answer that is no relation between two nodes',
      {
        'carries.rq': RELATION.replace('?below plan:serves', '?x plan:title ?below ; plan:serves'),
      },
      /^bad-relation: The relation carries\.rq: /u,
    ],
    ['has another ending', { 'carries.sparql': RELATION }, /^stray-file: .*ends in \.rq/u],
  ])('ends the command with 2 where it %s', async (_, relations, said) => {
    const { exitCode, output, errors } = await run(relations);

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n')).toMatch(said);
  });
});
