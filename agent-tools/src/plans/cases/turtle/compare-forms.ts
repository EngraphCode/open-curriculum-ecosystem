/**
 * Every case of the rules, judged twice by the same rules: as it is typed, and with its plans as Turtle.
 * It prints one line of JSON for each set. The first share prints the base set as Turtle before them.
 *
 * Run: `pnpm exec tsx agent-tools/src/plans/cases/turtle/compare-forms.ts <at>/<of> [<rule or family>...]`,
 * from the root of the repository.
 *
 * @packageDocumentation
 */

import { typeSafeKeys } from '@oaknational/type-helpers';

import { nodeFileSystem } from '../../file-system.js';
import type { Change } from '../case-form.js';
import { readCases, readGround } from '../cases-command.js';
import type { PlacedCases } from '../choose-cases.js';
import type { Ground } from '../lay-case.js';
import { Ontologies } from '../ontologies.js';
import { compareCase, sorted } from './compare-case.js';
import { pageToTurtle } from './page-to-turtle.js';
import { convertingBy, turtleFile, type BaseTurtle } from './read-back.js';

/** One set of a case, with what the case wants to be refused in it. */
interface NamedSet {
  readonly name: string;
  readonly family: string;
  readonly changes: readonly Change[];
  readonly wanted: readonly string[];
}

const setsOf = ({ rule, family, refused, twins }: PlacedCases): readonly NamedSet[] => [
  ...refused.map(({ changes, at, also }, index) => ({
    name: `${rule}, refused ${String(index + 1)}`,
    family,
    changes,
    wanted: [...at.map((place) => `${rule} at ${place}`), ...also],
  })),
  ...twins.map(({ changes, also }, index) => ({
    name: `${rule}, twin ${String(index + 1)}`,
    family,
    changes,
    wanted: also,
  })),
];

/** The plans of the base set, and the work that ended before it, as Turtle. */
function baseInTurtle({ plans, ended, ontology }: Ground, ontologies: Ontologies): BaseTurtle {
  const own = ontologies.of(ontology);
  if (!own.ok) {
    throw new Error(own.error.message);
  }
  const converting = convertingBy(own.value);
  return new Map(
    [...plans, ...ended].map(([file, text]) => {
      const made = pageToTurtle(text, converting);
      if (!made.ok) {
        throw new Error(`${file}: ${made.error}`);
      }
      return [turtleFile(file), made.value.text] as const;
    }),
  );
}

const print = (line: unknown): void => {
  process.stdout.write(`${JSON.stringify(line)}\n`);
};

async function run([share = '0/1', ...chosen]: readonly string[]): Promise<void> {
  const [at = 0, of = 1] = share.split('/').map(Number);
  const ground = await readGround(process.cwd(), nodeFileSystem);
  const cases = await readCases(process.cwd(), nodeFileSystem);
  if (!ground.ok || !cases.ok) {
    throw new Error('The cases cannot be read.');
  }
  const ontologies = new Ontologies(ground.value.ontology);
  const base = baseInTurtle(ground.value, ontologies);
  if (at === 0) {
    print({ base: Object.fromEntries(base) });
  }
  const isChosen = ({ rule, family }: PlacedCases): boolean =>
    chosen.length === 0 || chosen.includes(rule) || chosen.includes(family);
  const all: readonly NamedSet[] = [
    { name: 'the base set', family: '-', changes: [], wanted: [] },
    ...cases.value.rules.filter(isChosen).flatMap(setsOf),
  ];
  for (const { name, family, changes, wanted } of all.filter((_one, index) => index % of === at)) {
    const kinds = sorted(changes.map((change) => typeSafeKeys(change)[0] ?? ''));
    const compared = await compareCase(changes, wanted, { ground: ground.value, ontologies, base });
    print({ name, family, kinds, ...compared });
  }
}

await run(process.argv.slice(2));
