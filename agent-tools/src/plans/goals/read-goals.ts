/**
 * Files of goals, as statements for the graph that the rules are run over. A file of goals is Turtle,
 * holds one set of goals, and says nothing of a plan but its address.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { PlanOrigin, PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { Stood } from '../main-commit.js';
import { fileOf } from '../places.js';
import { readTurtle } from '../read-turtle.js';
import { reach, saidIn, shown, type Said } from '../turtle-subjects.js';
import { PLAN, PLAN_BASE, RDF_TYPE, RDFS_SUB_CLASS_OF } from '../vocabulary.js';
import { isNamedByDay } from './goal-files.js';
import { markOfSigned, signaturesIn } from './goal-marks.js';

/** A file of goals, by its repository and its path. */
export type GoalFile = Pick<PlanText, 'repository' | 'path' | 'text'>;

/** A file of goals as main has it. */
export interface GoalFileThen extends GoalFile {
  /** Which main it is of. */
  readonly stood: Stood;
  /** True where git says that it is gone since, and was not moved. */
  readonly isGone?: boolean;
}

/** A file that cannot be read as one set of goals, and why. */
export interface GoalFault extends PlanOrigin {
  readonly name: 'bad-goals';
  readonly message: string;
  /** No one field is at fault. */
  readonly key?: undefined;
  /** True where it is the file as main has it. */
  readonly isOnMain?: true;
}

/** What the files of goals say, and the file of everything that they hold. */
export interface GoalsRead {
  readonly quads: readonly Quad[];
  readonly origins: ReadonlyMap<string, PlanOrigin>;
}

const GOAL_SET = `${PLAN}GoalSet`;
const GOAL_PART = `${PLAN}GoalPart`;
const PRESENT_MARK = `${PLAN}presentGoalMark`;

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;

/** The class of a set of goals, and that of each part that one may hold, as the ontology has them. */
const classesOfGoals = (terms: readonly Quad[]): ReadonlySet<string> =>
  new Set([
    GOAL_SET,
    ...terms
      .filter(
        ({ predicate, object }) =>
          predicate.value === RDFS_SUB_CLASS_OF && object.value === GOAL_PART,
      )
      .map(({ subject }) => subject.value),
  ]);

const typesOf = (own: readonly Quad[]): readonly string[] =>
  own.filter(({ predicate }) => predicate.value === RDF_TYPE).map(({ object }) => object.value);

/** What is wrong with one subject of a file: its address, or what it is. */
function faultsOfSubject(own: readonly Quad[], classes: ReadonlySet<string>): readonly string[] {
  const [first] = own;
  if (first === undefined) {
    return [];
  }
  const { subject } = first;
  const name = shown(subject);
  const hasId =
    subject.value.startsWith(PLAN_BASE) && ID.test(subject.value.slice(PLAN_BASE.length));
  const types = typesOf(own);
  const isOne = types.length === 1 && types.every((type) => classes.has(type));
  return [
    ...(hasId
      ? []
      : [
          `The part ${name} has no address of its own. Give it one: ${PLAN_BASE} and a UUIDv7 in lower case.`,
        ]),
    ...(isOne
      ? []
      : [
          `${name} does not say once which part of a set of goals it is. Each subject of the file is one of: ${[...classes].map((one) => one.replace(PLAN, '')).join(', ')}. What a plan says stands in the plan.`,
        ]),
  ];
}

/** Name what the file has and its set does not hold. */
function notHeld(said: Said, set: string): readonly string[] {
  const reached = new Set<string>();
  reach(set, said, reached, () => true);
  return [...said]
    .filter(([address]) => !reached.has(address))
    .map(
      ([address]) =>
        `<${address}> is held by nothing in the set of this file. Let the set, or a part of it, name it, or take it out.`,
    );
}

/** Everything that keeps a file from being read as one set of goals. */
function faultsIn(
  quads: readonly Quad[],
  said: Said,
  classes: ReadonlySet<string>,
): readonly string[] {
  const sets = [...said].filter(([, own]) => typesOf(own).includes(GOAL_SET));
  const [set] = sets;
  if (set === undefined || sets.length > 1) {
    return [
      `The file has ${String(sets.length)} sets of goals. A file of goals has one \`plan:GoalSet\`.`,
    ];
  }
  return [
    ...[...said.values()].flatMap((own) => faultsOfSubject(own, classes)),
    ...notHeld(said, set[0]),
    ...(quads.some(({ predicate }) => predicate.value === PRESENT_MARK)
      ? ['The program works out `plan:presentGoalMark`, and no file gives it. Take it out.']
      : []),
  ];
}

/** Read one file, with the mark of the present text beside each signature. */
function readOneSet(
  { text, ...origin }: GoalFile,
  classes: ReadonlySet<string>,
): Result<readonly Quad[], readonly string[]> {
  const read = readTurtle([{ path: origin.path, text }]);
  if (!read.ok) {
    return err([`The file is not Turtle. ${read.error.message}`]);
  }
  const quads = read.value;
  const said = saidIn(quads);
  const faults = faultsIn(quads, said, classes);
  const marks = signaturesIn(quads).map((signature) =>
    quad(namedNode(signature), namedNode(PRESENT_MARK), literal(markOfSigned(said, signature))),
  );
  return faults.length === 0 ? ok([...quads, ...marks]) : err(faults);
}

/**
 * Read every file of goals, or give every fault of every file.
 *
 * @param terms - the terms of the ontology, which say what a set of goals may hold
 */
export function readGoals(
  files: readonly GoalFile[],
  terms: readonly Quad[],
): Result<GoalsRead, readonly GoalFault[]> {
  const classes = classesOfGoals(terms);
  const quads: Quad[] = [];
  const origins = new Map<string, PlanOrigin>();
  const faults: GoalFault[] = [];
  for (const file of files) {
    const origin = { repository: file.repository, path: file.path };
    const tell = (message: string): number =>
      faults.push({ name: 'bad-goals', message, ...origin });
    if (!isNamedByDay(file.path)) {
      tell(
        'A file of goals lies in the folder `goals/` itself, and has the day of its set as its name, such as `2026-12-30.ttl`. A second set of one day has a letter as well, such as `2026-12-30-b.ttl`. Rename it.',
      );
    }
    const read = readOneSet(file, classes);
    if (!read.ok) {
      read.error.forEach(tell);
      continue;
    }
    for (const address of new Set(read.value.map(({ subject }) => subject.value))) {
      const other = origins.get(address);
      if (other !== undefined) {
        tell(
          `<${address}> stands in ${fileOf(other)} as well. Give each part an address of its own.`,
        );
      }
      origins.set(address, origin);
    }
    quads.push(...read.value);
  }
  return faults.length === 0 ? ok({ quads, origins }) : err(faults);
}
