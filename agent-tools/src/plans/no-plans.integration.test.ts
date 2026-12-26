/** Proves, from source and over a tree in memory, when a repository with no plan passes, and when that it has none hides something. */

import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { GitRunner } from '../coordination/git.js';
import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { endedWith, gitOver, type GitTree } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { deliveryPlanText, NOW, workPlanText } from './test-helpers/samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const TIERS = '.agent/plans/tiers';
const PLANS: Tree = {
  [`${TIERS}/delivery-plan.md`]: deliveryPlanText,
  [`${TIERS}/work-plan.md`]: workPlanText(),
};

const LISTS = JSON.stringify({
  read_with: ['open-curriculum-ecosystem'],
  left_to_another_check: [],
  not_real: [],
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

interface Setting {
  readonly today?: Tree;
  readonly says?: NonNullable<GitTree['says']>;
  /** The files of each commit that the branch left main at, in place of the one that git gives. */
  readonly bases?: Readonly<Record<string, Tree>>;
  readonly onMain?: Tree;
}

/** Run over the plans of the repository itself. */
async function run({
  today = {},
  says = {},
  bases = {},
  onMain = {},
}: Setting): Promise<CommandResult> {
  const files = {
    ...ontologyTree,
    '/repo/.agent/plans/repositories.json': LISTS,
    '/repo/.agent/ontologies/planning/queries/rules/gone.rq': GONE,
    ...Object.fromEntries(Object.entries(today).map(([file, text]) => [`/repo/${file}`, text])),
  };
  const git = (then: Tree): GitRunner => gitOver({ tops: ['/repo/'], files, onMain: then, says });
  let then = onMain;
  const runGit: GitRunner = (args, cwd, input) => {
    // The files are listed first of all that is read of a commit.
    if (args[0] === 'ls-tree') {
      then = bases[args.at(-1) ?? ''] ?? onMain;
    }
    return git(then)(args, cwd, input);
  };
  const result = await runPlansCommand({
    argv: [],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
    runGit,
  });
  return { ...result, errors: result.errors.map(withSlashes) };
}

const TWO = { 'merge-base': ok('one\ntwo\n') };
const NOT_READ: readonly (readonly [string, NonNullable<GitTree['says']>, string])[] = [
  ['main is not there', { 'origin/main^{commit}': endedWith(128) }, 'no-main-branch'],
  ['the clone is shallow', { '--is-shallow-repository': ok('true\n') }, 'shallow-clone'],
  ['nothing is in common with main', { 'merge-base': endedWith(1) }, 'no-merge-base'],
];

describe('a repository with no plan', () => {
  it('passes where the branch left main at two commits, and neither had a plan', async () => {
    const { exitCode, output } = await run({ says: TWO });

    expect(exitCode).toBe(0);
    expect(output).toContain(
      'open-curriculum-ecosystem: nothing to compare, since no plan is here, and main had none where the branch left it',
    );
  });

  it.each(['one', 'two'])(
    'is refused where the branch left main at two commits, and %s had a plan',
    async (commit) => {
      const { exitCode, errors } = await run({ says: TWO, bases: { [commit]: PLANS } });

      expect(exitCode).toBe(2);
      expect(errors.join('\n')).toMatch(/^many-merge-bases: .*Merge origin\/main into the branch/u);
    },
  );

  it.each(NOT_READ)('passes where %s, and says that main was not read', async (_, says, name) => {
    const { exitCode, output } = await run({ says });

    expect(exitCode).toBe(0);
    expect(output).toContain(
      `open-curriculum-ecosystem: nothing to compare, since no plan is here. Main could not be read (${name}), so it is not known whether it had one`,
    );
  });

  it.each([...NOT_READ, ['the branch left main at two commits', TWO, 'many-merge-bases'] as const])(
    'is not what a repository with a plan is, which is refused where %s',
    async (_, says, name) => {
      const { exitCode, errors } = await run({ says, today: PLANS });

      expect(exitCode).toBe(2);
      expect(errors.join('\n').startsWith(`${name}: `)).toBe(true);
    },
  );

  it('is held to the rules where main had plans, and all of them are gone', async () => {
    const { exitCode, output } = await run({ onMain: PLANS });

    expect(exitCode).toBe(1);
    expect(output).toContain('Errors (2)');
    expect(output.join('\n')).toMatch(/gone: it is gone/u);
  });
});
