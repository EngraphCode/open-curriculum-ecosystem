/** Proves, from source and over a tree in memory, that the plans command finds, checks and stamps the files of goals. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from '../command-result.js';
import { runPlansCommand } from '../command.js';
import { gitOver } from '../test-helpers/git.js';
import { GOALS, GOAL_TERMS } from '../test-helpers/goals.js';
import { ONTOLOGY, ontologyTree } from '../test-helpers/ontology-tree.js';
import { NOW } from '../test-helpers/samples.js';
import { treeOf, withNoDrive, withSlashes } from '../test-helpers/tree.js';
import { PLAN } from '../vocabulary.js';
import { stampGoals } from './stamp-goals.js';

type Tree = Readonly<Record<string, string>>;

const PLANS = '.agent/plans/turtle';
const FILE = `${PLANS}/goals/2027-01-05.ttl`;
const LISTS = {
  '.agent/plans/repositories.json': JSON.stringify({
    read_with: ['alpha'],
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
const run = async (onMain: Tree, today: Tree, ...flags: readonly string[]): Promise<Run> =>
  runWith(onMain, today, [], ...flags);

/** The same, where these of the files of today are saved in another encoding than UTF-8. */
async function runWith(
  onMain: Tree,
  today: Tree,
  notUtf8: readonly string[],
  ...flags: readonly string[]
): Promise<Run> {
  const there = Object.entries({ ...LISTS, ...today });
  const files = {
    ...ontology,
    ...Object.fromEntries(there.map(([file, text]) => [`/alpha/${file}`, text])),
  };
  const tree = treeOf(files);
  const written: Record<string, string> = {};
  const result = await runPlansCommand({
    argv: ['--root', `alpha=/alpha/${PLANS}`, ...flags],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: {
      ...tree,
      readFile: async (file) =>
        notUtf8.some((one) => withSlashes(file) === `/alpha/${one}`)
          ? Uint8Array.of(0xe9)
          : tree.readFile(file),
      writeFile: async (file, text) => {
        written[withSlashes(file)] = text;
      },
    },
    runGit: gitOver({ tops: ['/alpha/'], files, onMain: { ...LISTS, ...onMain } }),
  });
  return { ...result, errors: result.errors.map(withNoDrive), written };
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

  it('runs the rules over the others where one cannot be read, today or on main', async () => {
    const other = `${PLANS}/goals/2027-01-06.ttl`;
    const main = { [FILE]: signed(GOALS) };
    const changed = { [FILE]: signed(GOALS.replace('Nobody asks', 'All ask')) };
    const today = await run(main, { ...changed, [other]: '' });
    const onMain = await run({ ...main, [other]: '' }, changed);

    for (const { output } of [today, onMain]) {
      expect(output.join('\n')).toContain(`alpha/${other}: bad-goals: `);
      expect(output.join('\n')).toContain('main has another mark');
    }
  });

  it('compares it with that of main', async () => {
    const main = { [FILE]: signed(GOALS) };
    const same = await run(main, main);
    const changed = await run(main, { [FILE]: signed(GOALS.replace('Nobody asks', 'All ask')) });

    expect(same.exitCode).toBe(0);
    expect(changed.exitCode).toBe(1);
    expect(changed.output.join('\n')).toContain('signed-anew: main has another mark');
  });

  it('refuses one of main that was moved out of the folder of goals', async () => {
    const text = signed(GOALS);
    const moved = await run({ [FILE]: text }, { 'plans/after/goals/2027-01-05.ttl': text });

    expect(moved.exitCode).toBe(1);
    expect(moved.output.join('\n')).toContain('signed-anew: main has another mark');
  });

  it('says of a fault in one of main that it is there', async () => {
    const { exitCode, output } = await run({ [FILE]: '' }, { [FILE]: signed(GOALS) });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(
      `alpha/${FILE}: bad-goals: Main, where this checkout left it, has this file so that it cannot be read, so nobody can compare it with what it was. If main has been mended since, merge it in here. There: The file has 0 sets of goals.`,
    );
    expect(output.join('\n')).not.toContain('--against');
  });

  it('says so too where that of today is not saved as UTF-8', async () => {
    const { exitCode, output } = await runWith({ [FILE]: '' }, { [FILE]: GOALS }, [FILE]);
    const told = output.filter((line) => line.startsWith(`- alpha/${FILE}: `));

    expect(exitCode).toBe(1);
    expect(told).toStrictEqual([
      expect.stringMatching(/: not-utf-8: .* Main, .* There: The file has 0 sets of goals\./u),
    ]);
  });

  it('says of one of main that cannot be read and is gone here to put it back', async () => {
    const { exitCode, output } = await run({ [FILE]: '' }, {});

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(
      `alpha/${FILE}: bad-goals: Main, where this checkout left it, has the file "${FILE}" so that it cannot be read, and here it is gone. Put it back. It stays an error, also once it is mended here. If main has been mended since, merge it in here. There: The file has 0 sets of goals.`,
    );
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
