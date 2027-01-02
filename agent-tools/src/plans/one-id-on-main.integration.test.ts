/** Proves, from source and over trees in memory, that one id on main in two repositories is refused, and never read as one plan. */

import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { GitRunner } from '../coordination/git.js';
import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver, type GitTree } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { CRITERION, DELIVERY_PLAN, NOW, WORK_PLAN, workPlanText } from './test-helpers/samples.js';
import { deliveryPlanTurtle, workPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';

type Tree = Readonly<Record<string, string>>;
type Says = NonNullable<GitTree['says']>;

const LISTS = '.agent/plans/repositories.json';
const TIERS = '.agent/plans/tiers';
const DELIVERY_FILE = `${TIERS}/delivery-plan.ttl`;
const WORK_FILE = `${TIERS}/work-plan.ttl`;
const lists = JSON.stringify({
  read_with: ['alpha', 'beta'],
});
const alpha: Tree = {
  [LISTS]: lists,
  [DELIVERY_FILE]: deliveryPlanTurtle,
  [WORK_FILE]: workPlanTurtle(),
};
/** A plan of beta alone, whose parts are its own too. */
const own = workPlanTurtle()
  .replaceAll('-8000-00000000000', '-8000-0000000000b')
  .replace(/p:serves :\S+/u, `p:serves :${DELIVERY_PLAN}`);
/** The id of the criterion of that plan. */
const OWN_CRITERION = CRITERION.replace('-8000-00000000000', '-8000-0000000000b');
const beta: Tree = { [LISTS]: lists, [WORK_FILE]: own };

/** What git says where main itself is checked out. */
const ON_MAIN_ITSELF: Says = {
  'HEAD^{commit}': ok('tip\n'),
  'merge-base': ok('tip\n'),
  'rev-list': ok('tip first second\n'),
  HEAD: ok('refs/heads/main\n'),
};

/** A repository: its files today, those that main held, and what git says of its branch. */
interface Repository {
  readonly today: Tree;
  readonly onMain: Tree;
  readonly says?: Says;
}

const under = (top: string, tree: Tree): Tree =>
  Object.fromEntries(Object.entries(tree).map(([file, text]) => [`${top}${file}`, text]));

const without = (tree: Tree, file: string): Tree =>
  Object.fromEntries(Object.entries(tree).filter(([path]) => path !== file));

/** Run over both repositories. */
async function runOver(ofAlpha: Repository, ofBeta: Repository): Promise<CommandResult> {
  const files = {
    ...ontologyTree,
    ...under('/alpha/', ofAlpha.today),
    ...under('/beta/', ofBeta.today),
  };
  const gitOf = ({ onMain, says = {} }: Repository): GitRunner =>
    gitOver({ tops: ['/alpha/', '/beta/'], files, onMain, says });
  const [gitOfAlpha, gitOfBeta] = [gitOf(ofAlpha), gitOf(ofBeta)];
  const runGit: GitRunner = (args, cwd, input) =>
    (withSlashes(cwd).startsWith('/beta') ? gitOfBeta : gitOfAlpha)(args, cwd, input);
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
    ['a plan', workPlanTurtle(), WORK_PLAN],
    ['a part of a plan', own.replaceAll(OWN_CRITERION, CRITERION), CRITERION],
  ])('is refused where it is that of %s', async (_, betaOnMain, id) => {
    const { exitCode, errors } = await runOver(
      { today: alpha, onMain: alpha },
      { today: beta, onMain: { ...beta, [WORK_FILE]: betaOnMain } },
    );

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(
      /^one-id-twice-on-main: .*alpha\/.agent\/plans\/tiers\/work-plan\.ttl and beta\/.agent\/plans\/tiers\/work-plan\.ttl/u,
    );
    expect(errors.join('\n')).toContain(id);
    expect(errors.join('\n')).toContain('merge it into what is checked out');
    expect(errors.join('\n')).not.toContain('--against');
  });

  it('is no fault where each repository has ids of its own', async () => {
    expect(
      await runOver({ today: alpha, onMain: alpha }, { today: beta, onMain: beta }),
    ).toMatchObject({ exitCode: 0, errors: [] });
  });
});

describe('a plan that went from one repository to another, both merged', () => {
  const MOVED = `${TIERS}/moved.ttl`;

  it.each<[string, string, string]>([
    ['a plan that serves another', WORK_FILE, workPlanTurtle()],
    ['a plan that another still serves', DELIVERY_FILE, deliveryPlanTurtle],
  ])(
    'is no fault while the first stands on main at the merge that took it out: %s',
    async (_, file, text) => {
      const both = { ...beta, [MOVED]: text };

      expect(
        await runOver(
          { today: without(alpha, file), onMain: alpha, says: ON_MAIN_ITSELF },
          { today: both, onMain: both },
        ),
      ).toMatchObject({ exitCode: 0, errors: [] });
    },
  );

  const asPage = {
    ...without(alpha, WORK_FILE),
    [`${TIERS}/work-plan.md`]: workPlanText(),
  };

  it.each<[string, Tree, Tree]>([
    ['is no good Turtle', alpha, { ...alpha, [WORK_FILE]: 'a b' }],
    ['is a page', asPage, asPage],
    [
      'is no good Turtle at another place',
      asPage,
      { ...without(alpha, WORK_FILE), [`${TIERS}/new/terms.ttl`]: `${workPlanTurtle()} a b` },
    ],
  ])(
    'is refused where the first still has it in a file that cannot be read, since it %s',
    async (_, onMain, today) => {
      const both = { ...beta, [MOVED]: workPlanTurtle() };
      const { exitCode, errors } = await runOver(
        { today, onMain, says: ON_MAIN_ITSELF },
        { today: both, onMain: both },
      );

      expect(exitCode).toBe(2);
      expect(errors.join('\n')).toMatch(
        /^one-id-twice-on-main: .*alpha\/\S+work-plan\.\S+ and beta\//u,
      );
    },
  );

  it.each<[string, Tree, Tree, Says, Says]>([
    ['both checkouts still hold it', alpha, { [MOVED]: workPlanTurtle() }, ON_MAIN_ITSELF, {}],
    ['the first is on a branch', without(alpha, WORK_FILE), { [MOVED]: workPlanTurtle() }, {}, {}],
    [
      'both stand on main and neither holds it now',
      without(alpha, WORK_FILE),
      {},
      ON_MAIN_ITSELF,
      ON_MAIN_ITSELF,
    ],
  ])('is refused where %s', async (_, alphaToday, more, saysOfAlpha, saysOfBeta) => {
    const { exitCode, errors } = await runOver(
      { today: alphaToday, onMain: alpha, says: saysOfAlpha },
      {
        today: { ...beta, ...more },
        onMain: { ...beta, [MOVED]: workPlanTurtle() },
        says: saysOfBeta,
      },
    );

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(
      /^one-id-twice-on-main: .*alpha\/.agent\/plans\/tiers\/work-plan\.ttl and beta\/.agent\/plans\/tiers\/moved\.ttl/u,
    );
  });
});
