/** Proves, from source and over trees in memory, that one id on main in two repositories is refused, and never read as one plan. */

import { describe, expect, it } from 'vitest';

import type { GitRunner } from '../coordination/git.js';
import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import {
  CRITERION,
  DELIVERY_PLAN,
  deliveryPlanText,
  NOW,
  WORK_PLAN,
  workPlanText,
} from './test-helpers/samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;

const LISTS = '.agent/plans/repositories.json';
const TIERS = '.agent/plans/tiers';
const lists = JSON.stringify({
  read_with: ['alpha', 'beta'],
  left_to_another_check: [],
  not_real: [],
});
const alpha: Tree = {
  [LISTS]: lists,
  [`${TIERS}/delivery-plan.md`]: deliveryPlanText,
  [`${TIERS}/work-plan.md`]: workPlanText(),
};
/** A plan of beta alone, whose parts are its own too. */
const own = workPlanText()
  .replaceAll('-8000-00000000000', '-8000-0000000000b')
  .replace(/^serves: .*$/mu, `serves: ${DELIVERY_PLAN}`);

const under = (top: string, tree: Tree): Tree =>
  Object.fromEntries(Object.entries(tree).map(([file, text]) => [`${top}${file}`, text]));

/** Run over both repositories, where beta holds one plan today and its main held another. */
async function runOver(betaOnMain: string): Promise<CommandResult> {
  const beta = { [LISTS]: lists, [`${TIERS}/work-plan.md`]: own };
  const files = { ...ontologyTree, ...under('/alpha/', alpha), ...under('/beta/', beta) };
  const tops = ['/alpha/', '/beta/'];
  const ofAlpha = gitOver({ tops, files, onMain: alpha });
  const ofBeta = gitOver({
    tops,
    files,
    onMain: { [LISTS]: lists, [`${TIERS}/work-plan.md`]: betaOnMain },
  });
  const runGit: GitRunner = (args, cwd, input) =>
    (withSlashes(cwd).startsWith('/beta') ? ofBeta : ofAlpha)(args, cwd, input);
  const roots = ['alpha', 'beta'].flatMap((name) => ['--root', `${name}=/${name}/${TIERS}`]);
  return runPlansCommand({
    argv: roots,
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
    runGit,
  });
}

describe('one id on main in two repositories', () => {
  it.each<[string, string, string]>([
    ['a plan', workPlanText(), WORK_PLAN],
    ['a part of a plan', own.replace(/(criteria:\n {2}- id: ).*/u, `$1${CRITERION}`), CRITERION],
  ])('is refused where it is that of %s', async (_, betaOnMain, id) => {
    const { exitCode, errors } = await runOver(betaOnMain);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(
      /^one-id-twice-on-main: .*alpha\/work-plan\.md and beta\/work-plan\.md/u,
    );
    expect(errors.join('\n')).toContain(id);
  });

  it('is no fault where each repository has ids of its own', async () => {
    expect(await runOver(own)).toMatchObject({ exitCode: 0, errors: [] });
  });
});
