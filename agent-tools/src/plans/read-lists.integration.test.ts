/** Proves, from source and over a tree in memory, what the lists of a repository may say, and what is told of them. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { deliveryPlanText, NOW, workPlanText } from './test-helpers/samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';
import { PLAN, PLANNING } from './vocabulary.js';

type Tree = Readonly<Record<string, string>>;

const FILE = '.agent/plans/repositories.json';
const NO_ENTRY = { read_with: ['alpha'], left_to_another_check: [], not_real: [] };
const drawn = { folder: 'docs/drawn/', reason: 'invented for a guide' };
const older = { folder: '.agent/plans/older/', check: 'the check of last year' };

/** A rule that refuses each name and each folder of each list, to show what a rule can see. */
const NAMES_ASKED = `
PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ?message
WHERE {
  { ?list plan:listOf ?of ; plan:readWith|plan:leavesFolder ?name . BIND("today" AS ?when) }
  UNION
  { GRAPH plan:onMain { ?list plan:listOf ?of ; plan:readWith|plan:leavesFolder ?name } BIND("main" AS ?when) }
  BIND(<${PLANNING}> AS ?subject)
  BIND(CONCAT(?when, ": ", ?of, " has ", ?name) AS ?message)
}
`;

/** The checkout of `alpha`, with a plan in its folder of plans and two in other folders. */
const alpha: Tree = {
  ...ontologyTree,
  '/alpha/.agent/plans/tiers/delivery-plan.md': deliveryPlanText,
  '/alpha/.agent/plans/tiers/work-plan.md': workPlanText(),
  '/alpha/docs/drawn/a.md': deliveryPlanText,
  '/alpha/docs/drawn/guide.md': '# How to draw',
  '/alpha/docs/pages/b.md': '# A page',
  '/alpha/.agent/plans/older/c.md': workPlanText(),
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
  return { ...result, errors: result.errors.map(withSlashes) };
}

const withLists = async (changes: object): Promise<CommandResult> =>
  runWith(JSON.stringify({ ...NO_ENTRY, ...changes }));

describe('the lists of a repository', () => {
  it('are told, with how many plans each entry leaves out, and which entries main does not have', async () => {
    const lists = {
      read_with: ['beta', 'alpha'],
      left_to_another_check: [older],
      not_real: [drawn],
    };
    const { exitCode, output } = await runWith(JSON.stringify(lists), {
      onMain: JSON.stringify({ ...lists, not_real: [] }),
    });

    expect(exitCode).toBe(0);
    expect(output.slice(0, 5)).toStrictEqual([
      'alpha = /alpha/.agent/plans/tiers',
      'alpha: read with alpha, beta',
      'alpha: left to another check, 1 in .agent/plans/older/ (0 on main): the check of last year',
      'alpha: not real, and passed over, 1 in docs/drawn/: invented for a guide (main does not have this entry)',
      'alpha: compared with main as it stood at base',
    ]);
  });

  it('are told with how many plans main had in a folder that is left to another check', async () => {
    const lists = JSON.stringify({
      ...NO_ENTRY,
      left_to_another_check: [older],
      not_real: [drawn],
    });
    const { output } = await runWith(lists, {
      onMain: lists,
      more: { '/alpha/.agent/plans/older/d.md': workPlanText() },
      moreOnMain: {
        '.agent/plans/older/c.md': workPlanText(),
        '.agent/plans/older/README.md': '# The older plans',
      },
    });

    expect(output).toContain(
      'alpha: left to another check, 2 in .agent/plans/older/ (1 on main): the check of last year',
    );
  });

  it('say of a repository that is read by itself that its limits are its own', async () => {
    const { output } = await withLists({ left_to_another_check: [older], not_real: [drawn] });

    expect(output).toContain(
      'alpha: its plans are read with no others, so each limit is counted in this repository alone, and not over a project that it is part of',
    );
  });

  it('reach the rules, those of today and those of main', async () => {
    const entries = { left_to_another_check: [older], not_real: [drawn] };
    const lists = (...names: readonly string[]): string =>
      JSON.stringify({ ...NO_ENTRY, ...entries, read_with: names });
    const { output } = await runWith(lists('alpha', 'gamma'), {
      onMain: lists('alpha', 'beta'),
      more: { '/repo/.agent/ontologies/planning/queries/rules/names-asked.rq': NAMES_ASKED },
    });

    expect(output.filter((line) => line.includes('names-asked'))).toStrictEqual([
      '- all plans: names-asked: main: alpha has .agent/plans/older/',
      '- all plans: names-asked: main: alpha has alpha',
      '- all plans: names-asked: main: alpha has beta',
      '- all plans: names-asked: today: alpha has .agent/plans/older/',
      '- all plans: names-asked: today: alpha has alpha',
      '- all plans: names-asked: today: alpha has gamma',
    ]);
  });

  it('name a folder with its slash or without it', async () => {
    const { exitCode } = await withLists({
      left_to_another_check: [older],
      not_real: [{ ...drawn, folder: 'docs/drawn' }],
    });

    expect(exitCode).toBe(0);
  });

  it.each([
    ['unclosed front matter', '---\ntype: WorkPlan\n'],
    ['a type in quotes', '---\n"type": "WorkPlan"\n---\n'],
    [
      'the whole address of a type',
      '---\ntype: https://terms.example.org/planning#WorkPlan\n---\n',
    ],
    ['an empty line before it', '\n---\ntype: WorkPlan\n---\n'],
    ['bad YAML after it', '---\ntype: WorkPlan\ntitle: [\n---\n'],
  ])('count a plan that has %s', async (_, text) => {
    const { output } = await runWith(
      JSON.stringify({ ...NO_ENTRY, left_to_another_check: [older], not_real: [drawn] }),
      {
        more: { '/alpha/docs/drawn/odd.md': text },
      },
    );

    expect(output.join('\n')).toContain('passed over, 2 in docs/drawn/');
  });

  it.each<[string, object, RegExp]>([
    ['a field that it does not know', { not_reel: [] }, /not_reel.*It holds `read_with`/su],
    ['no name in it', { read_with: 'alpha' }, /read_with.*It holds/su],
    ['a name that no repository has', { read_with: ['al pha'] }, /the name of a repository/u],
    ['a name twice', { read_with: ['alpha', 'alpha'] }, /"alpha" twice\. Take one/u],
    ['no name of its own', { read_with: ['beta'] }, /does not name "alpha".*Add that name/u],
    ['an entry with no reason', { not_real: [{ ...drawn, reason: ' - ' }] }, /say it in words/u],
    [
      'a field too many in an entry',
      { not_real: [{ ...drawn, until: 'May' }] },
      /until.*It holds/su,
    ],
    ['an entry with no check', { left_to_another_check: [{ folder: 'docs/' }] }, /check/u],
    ['a folder from the root', { not_real: [{ ...drawn, folder: '/docs/drawn/' }] }, /no `\/`/u],
    ['a folder of plans', { not_real: [{ ...drawn, folder: '.agent/plans/tiers' }] }, /hide/u],
    [
      'a folder in the home of plans',
      { not_real: [{ ...drawn, folder: '.agent/plans/older/' }] },
      /hide there.*move what is not real/u,
    ],
    ['a folder that holds one of plans', { not_real: [{ ...drawn, folder: '.agent' }] }, /hide/u],
    [
      'a folder that is not there',
      { not_real: [{ ...drawn, folder: 'docs/drown/' }] },
      /docs\/drown\/ is not there.*Correct the folder/u,
    ],
    [
      'a folder in other letters',
      { not_real: [{ ...drawn, folder: 'Docs/drawn/' }] },
      /not there, letter for letter/u,
    ],
    [
      'a folder with no plan',
      { not_real: [{ ...drawn, folder: 'docs/pages/' }] },
      /holds no plan/u,
    ],
    [
      'the folder that is read, for another check',
      { left_to_another_check: [{ ...older, folder: '.agent/plans/' }] },
      /is asked to read \.agent\/plans\/tiers\//u,
    ],
    [
      'one folder in two entries',
      { left_to_another_check: [{ ...older, folder: 'docs/' }], not_real: [drawn] },
      /two entries for the same files\. Keep one/u,
    ],
  ])('are refused with %s, and it says what to write', async (_, changes, said) => {
    const { exitCode, output, errors } = await withLists(changes);

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n')).toMatch(/^bad-lists: alpha\/\.agent\/plans\/repositories\.json/u);
    expect(errors.join('\n')).toMatch(said);
  });

  it.each([
    ['no such file', undefined, /^no-lists: .* is not there\. Write it\. It holds `read_with`/u],
    ['no JSON', '{', /^bad-lists: .*It holds/su],
    ['a list twice', '{"not_real":[],"not_real":[]}', /^bad-lists: .*"not_real" twice/u],
  ])('are refused with %s', async (_, text, said) => {
    const { exitCode, errors } = await runWith(text);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(said);
  });
});
