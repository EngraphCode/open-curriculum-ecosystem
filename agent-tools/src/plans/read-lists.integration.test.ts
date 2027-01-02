/** Proves, from source and over a tree in memory, what the lists of a repository may say, and what is told of them. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { NOW } from './test-helpers/samples.js';
import { deliveryPlanTurtle, workPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf, withNoDrive } from './test-helpers/tree.js';
import { PLAN, PLANNING } from './vocabulary.js';

type Tree = Readonly<Record<string, string>>;

const FILE = '.agent/plans/repositories.json';
const NO_ENTRY = { read_with: ['alpha'] };
/** The one folder of plans that is passed over. */
const OLD = 'records/non-compliant-plans';

/** A rule that refuses each name of each list, to show what a rule can see. */
const NAMES_ASKED = `
PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ?message
WHERE {
  { ?list plan:listOf ?of ; plan:readWith ?name . BIND("today" AS ?when) }
  UNION
  { GRAPH plan:onMain { ?list plan:listOf ?of ; plan:readWith ?name } BIND("main" AS ?when) }
  BIND(<${PLANNING}> AS ?subject)
  BIND(CONCAT(?when, ": ", ?of, " has ", ?name) AS ?message)
}
`;

/** The checkout of `alpha`, with its plans in their folder, and an old plan and a page of words in the folder that is passed over. */
const alpha: Tree = {
  ...ontologyTree,
  '/alpha/.agent/plans/tiers/delivery-plan.ttl': deliveryPlanTurtle,
  '/alpha/.agent/plans/tiers/work-plan.ttl': workPlanTurtle(),
  [`/alpha/${OLD}/a.md`]: '---\ntype: DeliveryPlan\n---\n',
  [`/alpha/${OLD}/guide.md`]: '# How to draw',
  '/alpha/docs/pages/b.md': '# A page',
};

/** Run over `alpha`, whose file of lists has this text, or is not there. */
async function runWith(
  lists: string | undefined,
  { more = {}, onMain, moreOnMain = {} }: { more?: Tree; onMain?: string; moreOnMain?: Tree } = {},
): Promise<CommandResult> {
  const files = { ...alpha, ...more, ...(lists !== undefined && { [`/alpha/${FILE}`]: lists }) };
  const result = await runPlansCommand({
    argv: ['--root', 'alpha=/alpha/.agent/plans/tiers'],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
    runGit: gitOver({
      tops: ['/alpha/'],
      files,
      ...(onMain !== undefined && { onMain: { ...moreOnMain, [FILE]: onMain } }),
    }),
  });
  return { ...result, errors: result.errors.map(withNoDrive) };
}

const withLists = async (changes: object): Promise<CommandResult> =>
  runWith(JSON.stringify({ ...NO_ENTRY, ...changes }));

describe('the lists of a repository', () => {
  it('are told, with how many pages are passed over in the one folder that is not read, whatever they say', async () => {
    const lists = JSON.stringify({ read_with: ['beta', 'alpha'] });
    const { exitCode, output } = await runWith(lists, { onMain: lists });

    expect(exitCode).toBe(0);
    expect(output.slice(0, 4)).toStrictEqual([
      'alpha = /alpha/.agent/plans/tiers',
      'alpha: read with alpha, beta',
      'alpha: passed over, 2 pages in records/non-compliant-plans/',
      'alpha: compared with main as it stood at base',
    ]);
  });

  it.each([
    'records/non-compliant-plans/a.ttl',
    'records/non-compliant-plans/deep/A.TTL',
    'records/non-compliant-plans-2/a.ttl',
    'non-compliant-plans/a.ttl',
    'docs/drawn/a.ttl',
  ])('pass over no plan in Turtle, and none in another folder, as %s', async (file) => {
    const { exitCode, output } = await runWith(JSON.stringify(NO_ENTRY), {
      more: { [`/alpha/${file}`]: deliveryPlanTurtle },
    });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('duplicate-id');
  });

  it.each(['docs/plan.md.template', 'docs/plan.md.case'])(
    'read no template and no page of a case as a plan, such as %s',
    async (file) => {
      const { exitCode, output } = await runWith(JSON.stringify(NO_ENTRY), {
        more: { [`/alpha/${file}`]: deliveryPlanTurtle },
      });

      expect(exitCode).toBe(0);
      expect(output.join('\n')).toContain(`passed over, 2 pages in ${OLD}/`);
    },
  );

  it('refuse a file with the ending of a template in the folder of plans, where a plan could hide', async () => {
    const { output } = await runWith(JSON.stringify(NO_ENTRY), {
      more: { '/alpha/.agent/plans/tiers/plan.md.template': deliveryPlanTurtle },
    });

    expect(output.join('\n')).toMatch(/: stray-file: .*plan\.md\.template is no plan/u);
  });

  it('miss no plan of main that now lies in the folder that is passed over', async () => {
    const lists = JSON.stringify(NO_ENTRY);
    const { exitCode } = await runWith(lists, {
      onMain: lists,
      moreOnMain: { [`${OLD}/a.md`]: '---\ntype: DeliveryPlan\n---\n' },
    });

    expect(exitCode).toBe(0);
  });

  it('say of a repository that is read by itself that its limits are its own', async () => {
    const { output } = await withLists({});

    expect(output).toContain(
      'alpha: its plans are read with no others, so each limit is counted in this repository alone, and not over a project that it is part of',
    );
  });

  it('reach the rules, those of today and those of main', async () => {
    const { output } = await runWith(JSON.stringify({ read_with: ['alpha', 'gamma'] }), {
      onMain: JSON.stringify({ read_with: ['alpha', 'beta'] }),
      more: { '/repo/.agent/ontologies/planning/queries/rules/names-asked.rq': NAMES_ASKED },
    });

    expect(output.filter((line) => line.includes('names-asked'))).toStrictEqual([
      '- all plans: names-asked: main: alpha has alpha',
      '- all plans: names-asked: main: alpha has beta',
      '- all plans: names-asked: today: alpha has alpha',
      '- all plans: names-asked: today: alpha has gamma',
    ]);
  });

  it.each([
    ['unclosed front matter', '---\ntype: WorkPlan\n'],
    ['a type in quotes', '---\n"type": "WorkPlan"\n---\n'],
    ['the whole address of a type', '---\ntype: https://example.org/oce/planning#WorkPlan\n---\n'],
    ['an empty line before it', '\n---\ntype: WorkPlan\n---\n'],
    ['bad YAML after it', '---\ntype: WorkPlan\ntitle: [\n---\n'],
  ])('count a plan that has %s', async (_, text) => {
    const { output } = await runWith(JSON.stringify(NO_ENTRY), {
      more: { [`/alpha/${OLD}/odd.md`]: text },
    });

    expect(output.join('\n')).toContain('passed over, 3 pages in records/non-compliant-plans/');
  });

  it.each<[string, object, RegExp]>([
    ['a field that it does not know', { not_reel: [] }, /not_reel.*It holds `read_with`/su],
    ['no name in it', { read_with: 'alpha' }, /read_with.*It holds/su],
    ['a name that no repository has', { read_with: ['al pha'] }, /the name of a repository/u],
    ['a name twice', { read_with: ['alpha', 'alpha'] }, /"alpha" twice\. Take one/u],
    ['no name of its own', { read_with: ['beta'] }, /does not name "alpha".*Add that name/u],
    ['a folder that is to be passed over', { not_real: [] }, /not_real.*It holds/su],
    ['a folder for another check', { left_to_another_check: [] }, /left_to_another_check/u],
  ])('are refused with %s, and it says what to write', async (_, changes, said) => {
    const { exitCode, output, errors } = await withLists(changes);

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n')).toMatch(/^bad-lists: alpha\/\.agent\/plans\/repositories\.json/u);
    expect(errors.join('\n')).toMatch(said);
  });

  it.each([
    [
      'no such file',
      undefined,
      /^no-lists: \/alpha\/\.agent\/plans\/repositories\.json is not there\. Write it\. It holds `read_with`/u,
    ],
    ['no JSON', '{', /^bad-lists: .*It holds/su],
    ['a list twice', '{"read_with":[],"read_with":[]}', /^bad-lists: .*"read_with" twice/u],
  ])('are refused with %s', async (_, text, said) => {
    const { exitCode, errors } = await runWith(text);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(said);
  });
});
