/** Proves, from source and over a tree in memory, that the plans command finds, checks and stamps the files of goals. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from '../command-result.js';
import { runPlansCommand } from '../command.js';
import { gitOver } from '../test-helpers/git.js';
import { GOALS, GOAL_TERMS } from '../test-helpers/goals.js';
import { ONTOLOGY, ontologyTree } from '../test-helpers/ontology-tree.js';
import { NOW } from '../test-helpers/samples.js';
import { treeOf, withSlashes } from '../test-helpers/tree.js';
import { PLAN } from '../vocabulary.js';
import { stampGoals } from './stamp-goals.js';

type Tree = Readonly<Record<string, string>>;

const PLANS = '.agent/plans/turtle';
const FILE = `${PLANS}/goals/2027-01-05.ttl`;
const LISTS = {
  '.agent/plans/repositories.json': JSON.stringify({
    read_with: ['alpha'],
    left_to_another_check: [],
    not_real: [],
  }),
  [`${PLANS}/README.md`]: 'Words about plans.',
};

const ontology: Tree = {
  ...ontologyTree,
  [`/repo/${ONTOLOGY}/rules/goals.ttl`]: GOAL_TERMS,
  [`/repo/${ONTOLOGY}/queries/rules/signed-anew.rq`]: `PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("main has another mark" AS ?message) WHERE {
  GRAPH plan:onMain { ?subject plan:signedMark ?was } FILTER NOT EXISTS { ?subject plan:signedMark ?was }
}`,
};

/** A text of goals with its mark written. */
function signed(text: string): string {
  const stamped = stampGoals(text);
  return stamped.ok ? stamped.value : stamped.error;
}

interface Run extends CommandResult {
  readonly written: Tree;
}

/** Run over `alpha`, with these files on main and those today. */
async function run(onMain: Tree, today: Tree, ...flags: readonly string[]): Promise<Run> {
  const there = Object.entries({ ...LISTS, ...today });
  const files = {
    ...ontology,
    ...Object.fromEntries(there.map(([file, text]) => [`/alpha/${file}`, text])),
  };
  const written: Record<string, string> = {};
  const result = await runPlansCommand({
    argv: ['--root', `alpha=/alpha/${PLANS}`, ...flags],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: {
      ...treeOf(files),
      writeFile: async (file, text) => {
        written[withSlashes(file)] = text;
      },
    },
    runGit: gitOver({ tops: ['/alpha/'], files, onMain: { ...LISTS, ...onMain } }),
  });
  return { ...result, errors: result.errors.map(withSlashes), written };
}

describe('the plans command over a file of goals', () => {
  it('reads one beside the plans, and takes it for no plan', async () => {
    const { exitCode, errors } = await run({}, { [FILE]: signed(GOALS) });

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });

  it('refuses one that is not a set of goals, by its file', async () => {
    const { exitCode, output } = await run({}, { [FILE]: `<${PLAN}a> a <${PLAN}b> .` });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(`alpha/${FILE}: bad-goals: The file has 0 sets of goals.`);
  });

  it('compares it with that of main', async () => {
    const main = { [FILE]: signed(GOALS) };
    const same = await run(main, main);
    const changed = await run(main, { [FILE]: signed(GOALS.replace('Nobody asks', 'All ask')) });

    expect(same.exitCode).toBe(0);
    expect(changed.exitCode).toBe(1);
    expect(changed.output.join('\n')).toContain('signed-anew: main has another mark');
  });

  it('compares it with that of main where the folder of plans stood elsewhere', async () => {
    const main = { 'plans/before/goals/2027-01-05.ttl': signed(GOALS) };
    const same = await run(main, { [FILE]: signed(GOALS) });
    const changed = await run(main, { [FILE]: signed(GOALS.replace('Nobody asks', 'All ask')) });

    expect(same).toMatchObject({ exitCode: 0, errors: [] });
    expect(changed.exitCode).toBe(1);
    expect(changed.output.join('\n')).toContain('signed-anew: main has another mark');
  });

  it('takes nothing else of main for goals: a sample in a folder that is left out, or another Turtle', async () => {
    const lists = JSON.stringify({
      read_with: ['alpha'],
      left_to_another_check: [],
      not_real: [{ folder: 'samples/', reason: 'These are samples.' }],
    });
    const { exitCode, errors } = await run(
      {
        '.agent/plans/repositories.json': lists,
        'samples/goals/2027-01-04.ttl': signed(GOALS),
        'football/goals/2027-01-04.ttl': '<https://example.org/a> a <https://example.org/b> .',
      },
      { [FILE]: signed(GOALS.replace('Nobody asks', 'All ask')) },
    );

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });

  it('says of a fault in one of main that it is there', async () => {
    const { exitCode, output } = await run({ [FILE]: '' }, { [FILE]: signed(GOALS) });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('The main branch has it so: The file has 0 sets of goals.');
  });

  it('writes the mark of a signature that waits for it, and leaves a signed file alone', async () => {
    const waiting = await run({}, { [FILE]: GOALS }, '--stamp');
    const done = await run({}, { [FILE]: signed(GOALS) }, '--stamp');

    expect(waiting.written).toStrictEqual({ [`/alpha/${FILE}`]: signed(GOALS) });
    expect(waiting.output).toContain('Stamped 1 of 1 files of goals');
    expect(done.written).toStrictEqual({});
    expect(done.output).toContain('Stamped 0 of 1 files of goals');
  });
});
