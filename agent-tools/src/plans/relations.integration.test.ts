/** Proves, from source and over a tree in memory, that a derived relation reaches the rules, and which one ends the command. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import { NOW } from './test-helpers/samples.js';
import { deliveryPlanTurtle, workPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf } from './test-helpers/tree.js';
import { PLAN, RULE_BASE } from './vocabulary.js';

const IN = `/repo/${ONTOLOGY}`;
const PREFIX = `PREFIX plan: <${PLAN}>\n`;

/** The invented relation, of a plan to each that serves it, and a rule that reads it. */
const RELATION = `${PREFIX}CONSTRUCT { ?above plan:carries ?below } WHERE { ?below plan:serves ?above }`;
const CARRIES_NONE = `${PREFIX}PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("it carries another" AS ?message)
WHERE { ?subject plan:carries ?below }`;
const DECLARED = `
plan:serves a owl:ObjectProperty .
plan:supports a owl:ObjectProperty .
plan:carries a owl:ObjectProperty .
plan:title a owl:DatatypeProperty .
plan:carriedName a owl:DatatypeProperty .`;

/** A delivery plan may have what the sample has, and nothing else. */
const CLOSED = `
@prefix plan: <${PLAN}> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rule: <${RULE_BASE}> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
rule:no-other a sh:NodeShape ; sh:targetClass plan:DeliveryPlan ; sh:closed true ;
  sh:ignoredProperties ( rdf:type plan:title plan:summary plan:pageHeading plan:lineCount plan:characterCount
    plan:frontMatterCount plan:frontMatterCommentCount plan:tickedBoxCount plan:readFrom plan:filePath plan:intent ) ;
  sh:message "it has another field" .`;

const TERMS_FILE = `${IN}/planning.ttl`;

const files: Readonly<Record<string, string>> = {
  ...ontologyTree,
  [TERMS_FILE]: (ontologyTree[TERMS_FILE] ?? '') + DECLARED,
  [`${IN}/queries/rules/carries-none.rq`]: CARRIES_NONE,
  '/.agent/plans/repositories.json': JSON.stringify({
    read_with: ['alpha'],
  }),
  '/plans/delivery-plan.ttl': deliveryPlanTurtle,
  '/plans/work-plan.ttl': workPlanTurtle(),
};

async function run(
  relations: Readonly<Record<string, string>>,
  argv: readonly string[] = [],
  more: Readonly<Record<string, string>> = {},
): Promise<CommandResult> {
  const own = Object.fromEntries(
    Object.entries(relations).map(([name, text]) => [`${IN}/queries/relations/${name}`, text]),
  );
  const all = { ...files, ...own, ...more };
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
    expect(output.join('\n')).toMatch(/alpha\/plans\/delivery-plan\.ttl.*it carries another/u);
  });

  it('has the number of its facts printed, also where it made none', async () => {
    const none = RELATION.replace(
      '?below plan:serves ?above',
      '?above plan:serves plan:WorkPlan . ?above plan:serves ?below',
    );
    const { output } = await run({ 'carries.rq': RELATION, 'idle.rq': none });

    expect(output).toContain('derived by carries.rq: 1 fact');
    expect(output).toContain('derived by idle.rq: 0 facts');
  });

  it('may be a text', async () => {
    const names = `${PREFIX}CONSTRUCT { ?above plan:carriedName ?title } WHERE { ?below plan:serves ?above ; plan:title ?title }`;
    const { errors, output } = await run({ 'names.rq': names });

    expect(errors).toStrictEqual([]);
    expect(output).toContain('derived by names.rq: 1 fact');
  });

  it.each([
    ['a file of rules', `${IN}/rules/agreed.ttl`],
    ['the file of terms', TERMS_FILE],
  ])('is stated by nobody else: not in %s', async (_, file) => {
    const stated = `${files[file] ?? ''}\nplan:WorkPlan plan:carries plan:DeliveryPlan .`;

    expect((await run({}, [], { [file]: stated })).errors).toStrictEqual([]);

    const { exitCode, errors } = await run({ 'carries.rq': RELATION }, [], { [file]: stated });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^bad-relation: It is stated .*#carries/u);
  });

  it('has its place in the closed list of each class of its domain, and of no other', async () => {
    const closing = {
      [`${IN}/queries/rules/carries-none.rq`]: CARRIES_NONE.replace(
        '?below }',
        '?below . FILTER(false) }',
      ),
      [`${IN}/shapes/closed.ttl`]: CLOSED,
    };
    const terms = files[TERMS_FILE] ?? '';
    const inDomain = async (domain: string): Promise<CommandResult> =>
      run({ 'carries.rq': RELATION }, [], {
        ...closing,
        [TERMS_FILE]: `${terms}\nplan:carries rdfs:domain ${domain} .`,
      });

    expect((await inDomain('plan:DeliveryPlan')).errors.join()).toBe('');
    expect((await inDomain('plan:WorkPlan')).output.join('\n')).toContain('it has another field');
    expect((await inDomain('plan:Plan')).exitCode).toBe(0);
    expect(
      (await inDomain('[ a owl:Class ; owl:unionOf ( plan:WorkPlan plan:DeliveryPlan ) ]'))
        .exitCode,
    ).toBe(0);
  });

  it('is part of what the version of the ontology is of', async () => {
    const some: readonly Readonly<Record<string, string>>[] = [
      {},
      { 'carries.rq': RELATION },
      { 'carries.rq': `${RELATION} # changed` },
    ];
    const versions = await Promise.all(
      some.map(async (relations) => (await run(relations, ['--stamp-ontology'])).output.join()),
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
      'asks for what main held, which would then stand among the facts of today',
      {
        'carries.rq': RELATION.replace(
          '?below plan:serves ?above',
          'GRAPH plan:onMain { ?below plan:serves ?above }',
        ),
      },
      /^graph-refused: The relation carries\.rq: .*by GRAPH/u,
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
      'makes a text that a plan states',
      { 'carries.rq': RELATION.replace('plan:carries', 'plan:title') },
      /^bad-relation: The relation carries\.rq: .*#title.*`title`/u,
    ],
    [
      'asks for what another makes, which asks for what it makes',
      {
        'a.rq': `${PREFIX}CONSTRUCT { ?a plan:serves ?b } WHERE { ?b plan:carries ?a }`,
        'carries.rq': RELATION,
      },
      /^relation-feeds-relation: The relation a\.rq /u,
    ],
    [
      'makes what a plan states',
      {
        'supports.rq': RELATION.replace('plan:carries', 'plan:serves').replace(
          'plan:serves ?a',
          'plan:supports ?a',
        ),
      },
      /^bad-relation: The relation supports\.rq: .*#serves.*`serves`/u,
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
