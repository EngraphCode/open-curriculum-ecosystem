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
  type GraphError,
  type QueryValues,
} from '@oaknational/graph-validate';
import { map, ok, type Result } from '@oaknational/result';

import { placeFinder } from './places.js';
import { addressOfFile, factsOf, inGraph, readFiles } from './read-files.js';
import { notRun, readOntology, valuesAt, type Ontology } from './read-ontology.js';
import type { ReadFile } from './read-turtle.js';
import type { CheckInput, Finding, OntologyError, TextFile } from './types.js';

/** What was found by running parts of the ontology, and the parts that could not be run. */
interface Ran<T> {
  readonly found: readonly T[];
  readonly notRun: readonly Finding[];
}

/**
 * Run some parts of the ontology together. Where that fails, run each half, so that one that fails is named and
 * the others are run.
 */
async function runEach<P, T>(
  parts: readonly P[],
  run: (some: readonly P[]) => Promise<Result<readonly T[], GraphError>>,
  nameOf: (part: P) => string,
): Promise<Ran<T>> {
  const [first] = parts;
  if (first === undefined) {
    return { found: [], notRun: [] };
  }
  const all = await run(parts);
  if (all.ok) {
    return { found: all.value, notRun: [] };
  }
  if (parts.length === 1) {
    return { found: [], notRun: [notRun(nameOf(first), [], all.error.message)] };
  }
  const middle = Math.ceil(parts.length / 2);
  const left = await runEach(parts.slice(0, middle), run, nameOf);
  const right = await runEach(parts.slice(middle), run, nameOf);
  return {
    found: [...left.found, ...right.found],
    notRun: [...left.notRun, ...right.notRun],
  };
}

const quadsOf = (files: readonly ReadFile[]): readonly Quad[] =>
  files.flatMap(({ quads }) => quads);

/** What some files say, where each thing stands, and what the relations make of it. */
async function graphOf(files: readonly ReadFile[], ontology: Ontology): Promise<Ran<Quad>> {
  const stated = [...quadsOf(files), ...files.flatMap(factsOf)];
  const data = [...quadsOf(ontology.terms), ...stated];
  const derived = await runEach(
    ontology.relations,
    (some) =>
      Promise.resolve(map(derive(data, some), (made) => made.flatMap(({ quads }) => quads))),
    ({ name }) => name,
  );
  return { found: [...stated, ...derived.found], notRun: derived.notRun };
}

/** Run the shapes, and then the queries. */
async function runRules(
  data: readonly Quad[],
  { shapes, rules }: Ontology,
  values: QueryValues,
): Promise<Ran<RuleFinding>> {
  const byShapes = await runEach(
    shapes.length === 0 ? [] : [shapes],
    () => check({ data, shapes, ruleQueries: [], values }),
    () => 'shapes',
  );
  const byQueries = await runEach(
    rules,
    (some) => check({ data, shapes: [], ruleQueries: some, values }),
    ({ rule }) => rule,
  );
  return {
    found: [...byShapes.found, ...byQueries.found],
    notRun: [...byShapes.notRun, ...byQueries.notRun],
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

/** What held before, without each file that cannot be read today: nothing can be said of how it changed. */
function readBefore(before: readonly TextFile[], unreadToday: readonly Finding[]) {
  const unread = new Set(unreadToday.map(({ subject }) => subject));
  const read = readFiles(before.filter(({ path }) => !unread.has(path)));
  return {
    files: read.files,
    // What stands at a commit cannot be mended there, so it refuses nothing.
    unread: read.unread.map(({ message, ...finding }) => ({
      ...finding,
      severity: 'warning' as const,
      message: `At the commit to compare with. ${message}`,
    })),
  };
}

/**
 * Check files against every rule of an ontology, and give every finding of every file.
 *
 * A file that cannot be read, and a rule that cannot be run, are findings too, and the rest is checked. An error
 * is given only where the ontology cannot be used at all.
 */
export async function checkFiles(
  input: CheckInput,
): Promise<Result<{ readonly findings: readonly Finding[] }, OntologyError>> {
  const read = await ontologyOf(input.ontology);
  if (!read.ok) {
    return read;
  }
  const ontology = read.value;
  const today = readFiles(input.files);
  const then = readBefore(ontology.before === undefined ? [] : input.before, today.unread);
  const now = await graphOf(today.files, ontology);
  const before = await graphOf(then.files, ontology);
  const data = [
    ...quadsOf(ontology.terms),
    ...now.found,
    ...today.files.flatMap(({ path, quads }) => inGraph(quads, addressOfFile(path))),
    ...(ontology.before === undefined ? [] : inGraph(before.found, ontology.before)),
  ];
  const ran = await runRules(data, ontology, valuesAt(input.now));
  const placeOf = placeFinder([today.files, then.files, ontology.terms]);
  return ok({
    findings: [
      ...today.unread,
      ...then.unread,
      ...ontology.notRun,
      ...now.notRun,
      ...before.notRun,
      ...ran.notRun,
      ...ran.found.map(({ rule, severity, subject, message, path }) => ({
        rule,
        severity,
        ...placeOf(subject),
        message,
        ...(path !== undefined && { property: path }),
      })),
    ],
  });
}
