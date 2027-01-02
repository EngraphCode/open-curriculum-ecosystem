/** Proves, from source and over a tree in memory, that a repository with no plan is held to every rule, as one with plans is. */

import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { endedWith, gitOver, type GitTree } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { NOW } from './test-helpers/samples.js';
import { deliveryPlanTurtle, workPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf, withNoDrive } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const TIERS = '.agent/plans/tiers';
const PLANS: Tree = {
  [`${TIERS}/delivery-plan.ttl`]: deliveryPlanTurtle,
  [`${TIERS}/work-plan.ttl`]: workPlanTurtle(),
};

const LISTS = JSON.stringify({
  read_with: ['open-curriculum-ecosystem'],
});

/** A rule that is broken by each plan that main has and that is gone here. */
const GONE = `PREFIX plan: <https://example.org/oce/planning#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("it is gone" AS ?message)
WHERE {
  GRAPH plan:onMain { ?subject plan:title ?was }
  FILTER NOT EXISTS { ?subject plan:title ?is }
}
`;

/** A rule that is broken by each repository in which there is no delivery plan. */
const WANTED = `PREFIX plan: <https://example.org/oce/planning#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("it has no delivery plan" AS ?message)
WHERE {
  ?subject plan:readsRepository ?repository .
  FILTER NOT EXISTS { ?wanted a plan:DeliveryPlan ; plan:readFrom ?repository }
}
`;

interface Setting {
  readonly today?: Tree;
  readonly says?: NonNullable<GitTree['says']>;
  readonly onMain?: Tree;
}

/** Run over the plans of the repository itself. */
async function run({ today = {}, says = {}, onMain = {} }: Setting): Promise<CommandResult> {
  const files = {
    ...ontologyTree,
    '/repo/.agent/plans/repositories.json': LISTS,
    '/repo/.agent/ontologies/planning/queries/rules/gone.rq': GONE,
    '/repo/.agent/ontologies/planning/queries/rules/wanted.rq': WANTED,
    ...Object.fromEntries(Object.entries(today).map(([file, text]) => [`/repo/${file}`, text])),
  };
  const runGit = gitOver({ tops: ['/repo/'], files, onMain, says });
  const result = await runPlansCommand({
    argv: [],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
    runGit,
  });
  return { ...result, errors: result.errors.map(withNoDrive) };
}

const NOT_READ: readonly (readonly [string, NonNullable<GitTree['says']>, string])[] = [
  ['main is not there', { 'for-each-ref': ok(''), remote: ok('') }, 'no-main-branch'],
  ['main was not fetched', { 'for-each-ref': ok('') }, 'origin-main-not-fetched'],
  ['the clone is shallow', { '--is-shallow-repository': ok('true\n') }, 'shallow-clone'],
  ['nothing is in common with main', { 'merge-base': endedWith(1) }, 'no-merge-base'],
  ['the branch left main at two commits', { 'merge-base': ok('one\ntwo\n') }, 'many-merge-bases'],
];

describe('a repository with no plan', () => {
  it.each([
    ['no folder for them', {}],
    ['a folder for them that holds none', { [`${TIERS}/.DS_Store`]: 'left by macOS' }],
  ])('is refused by a rule that asks for one, where there is %s', async (_, today) => {
    const { exitCode, output } = await run({ today });

    expect(exitCode).toBe(1);
    expect(output).toContain('Errors (1)');
    expect(output.join('\n')).toMatch(/wanted: it has no delivery plan/u);
  });

  it('is not what a repository with that plan is, which passes', async () => {
    const { exitCode, output } = await run({ today: PLANS });

    expect(output.join('\n')).not.toMatch(/wanted: /u);
    expect(exitCode).toBe(0);
  });

  it.each(NOT_READ)('is refused where %s, as one with plans is', async (_, says, name) => {
    for (const today of [{}, PLANS]) {
      const { exitCode, errors } = await run({ says, today });

      expect(exitCode).toBe(2);
      expect(errors.join('\n').startsWith(`${name}: `)).toBe(true);
    }
  });

  it('is refused for each plan that main had, where all of them are gone', async () => {
    const { exitCode, output } = await run({ onMain: PLANS });

    expect(exitCode).toBe(1);
    expect(output).toContain('Errors (3)');
    expect(output.join('\n')).toMatch(/gone: it is gone/u);
  });
});
