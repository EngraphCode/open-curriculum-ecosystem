/** Runs the plans command from source over a tree in memory, and keeps what it writes. */

import { err } from '@oaknational/result';

import type { GitRunner } from '../../coordination/git.js';
import type { CommandResult } from '../command-result.js';
import { runPlansCommand } from '../command.js';
import type { PlanFileSystem } from '../file-system.js';
import type { Mint } from '../uuid-v7.js';
import { gitOver } from './git.js';
import { deliveryPlanText, NOW, workPlanText } from './samples.js';
import { treeOf, withSlashes } from './tree.js';

export type Tree = Readonly<Record<string, string>>;

/** The time of a run, and no chance at all: each id is the same. */
const MINT: Mint = { now: Date.parse(NOW), digits: (count: number): string => '0'.repeat(count) };
/** What each checkout says of itself: the one that holds the ontology, and the one that holds the roots. */
export const lists = {
  '/repo/.agent/plans/repositories.json': JSON.stringify({
    read_with: ['open-curriculum-ecosystem'],
    left_to_another_check: [],
    not_real: [],
  }),
  '/.agent/plans/repositories.json': JSON.stringify({
    read_with: ['alpha', 'beta'],
    left_to_another_check: [],
    not_real: [],
  }),
};

/** Git over a commit that holds no plan. */
export const noPlansBefore = (files: Tree): GitRunner => gitOver({ tops: ['/', '/repo/'], files });
/** Git that does not have the commit to compare with. */
export const noCommit =
  (files: Tree): GitRunner =>
  (args, cwd) =>
    args.includes('--verify')
      ? err(new Error('unknown revision'))
      : noPlansBefore(files)(args, cwd);

/** The two sample plans, in the folder of a root. */
export const plans = {
  '/plans/delivery-plan.md': deliveryPlanText,
  '/plans/work-plan.md': workPlanText(),
};

/** What a run leaves behind, with the files that it wrote. */
interface Run extends CommandResult {
  readonly written: Tree;
}

/** A mint whose ids all differ, from a first number on. */
export function mintFrom(first: number): Mint {
  let next = first;
  return {
    now: MINT.now,
    digits: (count) => {
      next += 1;
      return next.toString(16).padStart(count, '0');
    },
  };
}

/** Run it with these arguments. A file of `closed` cannot be written. */
export async function runWith(
  fileSystem: PlanFileSystem,
  runGit: GitRunner,
  argv: readonly string[],
  closed: readonly string[] = [],
  mint: Mint = MINT,
): Promise<Run> {
  const written: Record<string, string> = {};
  const refuseClosed = (file: string): void => {
    if (closed.includes(withSlashes(file))) {
      throw Object.assign(new Error('permission denied'), { code: 'EACCES' });
    }
  };
  const result = await runPlansCommand({
    argv,
    cwd: '/repo',
    mint,
    runGit,
    fileSystem: {
      ...fileSystem,
      writeFile: async (file, text) => {
        refuseClosed(file);
        written[withSlashes(file)] = text;
      },
      createFile: async (file, text) => {
        const isThere = await fileSystem.readFile(file).then(
          () => true,
          () => false,
        );
        if (isThere) {
          throw Object.assign(new Error('file already exists'), { code: 'EEXIST' });
        }
        refuseClosed(file);
        written[withSlashes(file)] = text;
      },
    },
  });
  return { ...result, errors: result.errors.map(withSlashes), written };
}

/** Run it over these files, with what each checkout says of itself. */
export const runPlans = async (files: Tree, ...argv: readonly string[]): Promise<Run> =>
  runWith(treeOf({ ...lists, ...files }), noPlansBefore(files), argv);
