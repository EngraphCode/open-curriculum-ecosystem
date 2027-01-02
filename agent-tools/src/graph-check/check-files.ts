/**
 * Checks files of statements against every rule of an ontology.
 *
 * It reads the files, says where each thing stands, and passes all of it to the rules. It knows no rule and no
 * word of an ontology: what is asked is asked there.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import {
  check,
  derive,
  type Finding as RuleFinding,
  type QueryValues,
  type ReadyRelation,
} from '@oaknational/graph-validate';
import { map, ok, type Result } from '@oaknational/result';

import { placeFinder } from './places.js';
import { readBefore } from './read-before.js';
import { addressOfFile, factsOf, inGraph, readFiles, thereOf, unreadOf } from './read-files.js';
import { notRun, readOntology, valuesAt, type Ontology } from './read-ontology.js';
import type { ReadFile } from './read-turtle.js';
import { runEach, type Ran } from './run-each.js';
import type { Checked, CheckInput, Finding, OntologyError, TextFile } from './types.js';

const MESSAGE = 'http://www.w3.org/ns/shacl#message';

const quadsOf = (files: readonly ReadFile[]): readonly Quad[] =>
  files.flatMap(({ quads }) => quads);

/** What some files say, where each thing stands, what is there, and what the relations make of it. */
async function graphOf(
  files: readonly ReadFile[],
  ontology: Ontology,
  there: readonly string[] = [],
): Promise<Ran<ReadyRelation, Quad>> {
  const terms = quadsOf(ontology.terms);
  const stated = [...quadsOf(files), ...files.flatMap(factsOf), ...thereOf(there, terms)];
  const data = [...terms, ...stated];
  const { found, failed } = await runEach(ontology.relations, (some) =>
    Promise.resolve(map(derive(data, some), (made) => made.flatMap(({ quads }) => quads))),
  );
  return { found: [...stated, ...found], failed };
}

/** Say which relations failed, and over which files: a relation can fail over those of one side alone. */
const notDerived = ({ failed }: Ran<ReadyRelation, Quad>, over: string): readonly Finding[] =>
  failed.map(({ part: { name }, why }) => notRun(name, [name], `It failed over ${over}. ${why}`));

/** How many rules some shapes hold. Each shape that can report has a message, and no other has to. */
const rulesIn = (shapes: readonly Quad[]): number =>
  new Set(
    shapes
      .filter(({ predicate }) => predicate.value === MESSAGE)
      .map(({ subject }) => subject.value),
  ).size;

/** What the rules found, which of them could not be run, and how many ran. */
interface RanRules {
  readonly found: readonly RuleFinding[];
  readonly notRun: readonly Finding[];
  readonly count: number;
}

/** Run the shapes, and then the queries. */
async function runRules(
  data: readonly Quad[],
  { shapes, rules }: Ontology,
  values: QueryValues,
): Promise<RanRules> {
  const byShapes = await runEach(shapes.length === 0 ? [] : [shapes], () =>
    check({ data, shapes, ruleQueries: [], values }),
  );
  const byQueries = await runEach(rules, (some) =>
    check({ data, shapes: [], ruleQueries: some, values }),
  );
  return {
    found: [...byShapes.found, ...byQueries.found],
    notRun: [
      ...byShapes.failed.map(({ why }) => notRun('shapes', [], why)),
      ...byQueries.failed.map(({ part, why }) => notRun(part.rule, [], why)),
    ],
    count:
      (byShapes.failed.length === 0 ? rulesIn(shapes) : 0) + rules.length - byQueries.failed.length,
  };
}

/** The ontologies that were read, by the list of files that each was handed over as. */
const ontologies = new WeakMap<readonly TextFile[], Promise<Result<Ontology, OntologyError>>>();

/** Read an ontology, once for the same list of files. */
function ontologyOf(files: readonly TextFile[]): Promise<Result<Ontology, OntologyError>> {
  const known = ontologies.get(files) ?? readOntology(files);
  ontologies.set(files, known);
  return known;
}

/**
 * Check files against every rule of an ontology, and give every finding of every file.
 *
 * A file that cannot be read today, and a rule that cannot be run, are errors too, and the rest is checked. One that
 * cannot be read at the commit to compare with is compared by its newest older version that can. That is a warning,
 * also where no version can be read and nothing is compared for it. It is an error only where it is not known which
 * version is the newest that can be read.
 *
 * This gives an error itself only where the ontology cannot be used at all.
 */
export async function checkFiles(input: CheckInput): Promise<Result<Checked, OntologyError>> {
  const read = await ontologyOf(input.ontology);
  if (!read.ok) {
    return read;
  }
  const ontology = read.value;
  const compares = ontology.before !== undefined;
  const today = await readFiles(input.files);
  const then = compares
    ? await readBefore(input.before, input.olderOf)
    : { files: [], findings: [] };
  const now = await graphOf(today, ontology, input.there);
  const before = compares
    ? await graphOf(then.files, ontology, input.thereBefore)
    : { found: [], failed: [] };
  const data = [
    ...quadsOf(ontology.terms),
    ...now.found,
    ...today.flatMap(({ path, quads }) => inGraph(quads, addressOfFile(path))),
    ...(ontology.before === undefined ? [] : inGraph(before.found, ontology.before)),
  ];
  const ran = await runRules(data, ontology, valuesAt(input.now));
  const placeOf = placeFinder([today, then.files, ontology.terms]);
  return ok({
    findings: [
      ...unreadOf(today),
      ...then.findings,
      ...ontology.notRun,
      ...notDerived(now, 'the files of today'),
      ...notDerived(before, 'the files at the commit to compare with'),
      ...ran.notRun,
      ...ran.found.map(({ rule, severity, subject, message, path }) => ({
        rule,
        severity,
        ...placeOf(subject),
        message,
        ...(path !== undefined && { property: path }),
      })),
    ],
    rulesRun: ran.count,
    compares,
  });
}
