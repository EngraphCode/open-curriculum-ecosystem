/** Proves, from source and over a tree in memory, that a file of main which the branch moved and then edited is still known, and that no plan leaves main by that in silence. */

import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { endedWith, gitOver, type GitTree } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { NOW, WORK_PLAN } from './test-helpers/samples.js';
import { deliveryPlanTurtle, workPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf } from './test-helpers/tree.js';
import { PLAN } from './vocabulary.js';

type Tree = Readonly<Record<string, string>>;

const TIERS = '.agent/plans/tiers';
const OLDER = '.agent/plans/older';
const RULES = '/repo/.agent/ontologies/planning/queries/rules';
const IS_GONE = 'left: it is gone';
const WAS_THERE = 'known: it was there';

const SELECT = `PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity)`;

const rules: Tree = {
  // Names each plan that was on main and is not read today.
  [`${RULES}/left.rq`]: `${SELECT} ("it is gone" AS ?message)
WHERE { GRAPH plan:onMain { ?subject a plan:WorkPlan } FILTER NOT EXISTS { ?subject a plan:WorkPlan } }
`,
  // Names each plan whose file is known to have held this one on main.
  [`${RULES}/known.rq`]: `${SELECT} ("it was there" AS ?message)
WHERE { ?subject plan:idBefore "${WORK_PLAN}" }
`,
};

const always: Tree = {
  '.agent/plans/repositories.json': JSON.stringify({ read_with: ['alpha'] }),
  [`${TIERS}/delivery-plan.ttl`]: deliveryPlanTurtle,
};

/** Run over `alpha`, where main had the work plan at one place, and today has a file at another. */
async function run(
  before: string,
  today: Tree,
  git: Pick<GitTree, 'moved' | 'steps' | 'says'>,
): Promise<CommandResult> {
  const here = Object.entries({ ...always, ...today });
  const files = {
    ...ontologyTree,
    ...rules,
    ...Object.fromEntries(here.map(([file, text]) => [`/alpha/${file}`, text])),
  };
  return runPlansCommand({
    argv: ['--root', `alpha=/alpha/${TIERS}`, '--against', 'origin/main'],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
    runGit: gitOver({
      tops: ['/alpha/'],
      files,
      onMain: { ...always, [before]: workPlanTurtle() },
      ...git,
    }),
  });
}

const print = ({ output }: CommandResult): string => output.join('\n');

describe('a file of main that one commit moved and a later one edited', () => {
  it.each(['docs/a.ttl.case', 'docs/a.ttl.template'])(
    'is no plan that is gone where it lay outside the folders of plans, and is now %s',
    async (now) => {
      const result = await run(
        'docs/a.ttl',
        { [now]: 'edited' },
        { steps: [{ 'docs/a.ttl': now }] },
      );

      expect(result.errors).toStrictEqual([]);
      expect(print(result)).not.toContain(IS_GONE);
    },
  );

  it('is known where it is a plan still, and is not gone', async () => {
    const was = `${TIERS}/work-plan.ttl`;
    const now = `${TIERS}/new/plan.ttl`;
    const result = await run(was, { [now]: workPlanTurtle() }, { steps: [{ [was]: now }] });

    expect(print(result)).toContain(WAS_THERE);
    expect(print(result)).not.toContain(IS_GONE);
  });

  it('is known where two commits moved it', async () => {
    const was = `${TIERS}/work-plan.ttl`;
    const between = 'docs/between.ttl';
    const now = `${TIERS}/new/plan.ttl`;
    const steps: readonly Tree[] = [{ [was]: between }, { [between]: now }];
    const result = await run(was, { [now]: workPlanTurtle() }, { steps });

    expect(print(result)).toContain(WAS_THERE);
  });

  it('is gone where it was taken out of its new place, and another file is there now', async () => {
    const now = 'docs/a.ttl.case';
    const steps: readonly Tree[] = [{ 'docs/a.ttl': now }, { [now]: '' }];

    expect(print(await run('docs/a.ttl', { [now]: 'another' }, { steps }))).toContain(IS_GONE);
  });

  it('is gone where it was a page, and was edited in the folder of old pages', async () => {
    const was = `${TIERS}/work-plan.md`;
    const now = 'records/non-compliant-plans/work-plan.md';
    const result = await run(was, { [now]: 'edited' }, { steps: [{ [was]: now }] });

    expect(print(result)).toContain('here it is gone. Move it, with the text that main has');
  });

  it('is gone where no commit moved it, and another file is new', async () => {
    const result = await run('docs/a.ttl', { 'docs/a.ttl.case': 'another' }, {});

    expect(print(result)).toContain(IS_GONE);
  });

  it.each(['rev-list', 'diff-tree'])('stops the run where git fails at %s', async (verb) => {
    const says = { [verb]: endedWith(128) };
    const result = await run('docs/a.ttl', { 'docs/a.ttl.case': 'edited' }, { says });

    expect(result.exitCode).toBe(2);
    expect(result.errors.join('\n')).toMatch(/^main-not-read: git does not say wh.* after base /u);
  });

  it('asks nothing of each commit where no file is gone', async () => {
    const says = { 'diff-tree': endedWith(128), diff: ok('') };
    const result = await run('docs/a.ttl', { 'docs/a.ttl': workPlanTurtle() }, { says });

    expect(result.errors).toStrictEqual([]);
  });
});

describe('a plan of main that is now a template or a case', () => {
  const ways: readonly [string, (was: string, now: string) => Pick<GitTree, 'moved' | 'steps'>][] =
    [
      ['moved as it was', (was, now) => ({ moved: { [was]: now } })],
      ['moved, and edited later', (was, now) => ({ steps: [{ [was]: now }] })],
    ];
  const places = [
    [`${TIERS}/work-plan.ttl`, `${TIERS.replace('tiers', 'drawn')}/work-plan.ttl.case`],
    [`${TIERS}/work-plan.ttl`, 'docs/work-plan.ttl.template'],
    [`${OLDER}/work-plan.ttl`, `${OLDER}/work-plan.ttl.case`],
    [`${OLDER}/work-plan.ttl`, 'docs/work-plan.ttl.template'],
  ] as const;

  it.each(
    ways.flatMap(([way, git]) =>
      places.map(([was, now]) => [way, was, now, git(was, now)] as const),
    ),
  )('is gone, %s, from %s to %s', async (_, was, now, git) => {
    expect(print(await run(was, { [now]: 'edited' }, git))).toContain(IS_GONE);
  });
});
