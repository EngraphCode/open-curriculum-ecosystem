/**
 * A plan that is held as Turtle, given back as the text of its page, so that everything after the
 * reading of the file is the same for both: the loader, the rules and the marks.
 *
 * What a page could not say as the Turtle does is refused, and nothing is left out in silence but
 * what the program works out for itself.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';
import { stringify } from 'yaml';

import type { CouldNotRunError } from './command-result.js';
import type { TextFile } from './file-system.js';
import type { PageTerms } from './page-terms.js';
import { readTurtle } from './read-turtle.js';
import { bodyOf, SUMMARY } from './turtle-body.js';
import { fieldValue, idOf, type FieldValue } from './turtle-values.js';
import { OF_THE_FILE, PLAN, RDF_TYPE } from './vocabulary.js';

const LEFT_EMPTY = `${PLAN}leftEmpty`;
const MARKS = `${PLAN}MarkOfPart`;

const TURTLE = /\.ttl$/iu;

/** Whether a file is Turtle, by its name. */
export const isTurtle = (file: string): boolean => TURTLE.test(file);

/** What the program works out for itself, from the page or from the statements. A file may have it, and it is never read. */
const WORKED_OUT: ReadonlySet<string> = new Set([
  ...OF_THE_FILE,
  ...['pageHeading', 'markOf', 'textMark', 'agreementMark', 'outlineMark'].map(
    (name) => PLAN + name,
  ),
]);

/** What a file that is no plan, and may have a field of one, is of. */
const RECORDS: ReadonlySet<string> = new Set([`${PLAN}DecisionRecord`, `${PLAN}ThingInUse`]);

/** The statements of one file, by what each is about, and what is found on the way through them. */
interface Walk {
  readonly terms: PageTerms;
  readonly said: ReadonlyMap<string, readonly Quad[]>;
  /** Each plan and part that has its place in the page. */
  readonly placed: Set<string>;
  readonly faults: string[];
}

/** The statements that somebody wrote, by what each is about. */
function writtenIn(quads: readonly Quad[]): ReadonlyMap<string, readonly Quad[]> {
  const said = new Map<string, Quad[]>();
  for (const one of quads) {
    const isWorkedOut =
      WORKED_OUT.has(one.predicate.value) ||
      (one.predicate.value === RDF_TYPE && one.object.value === MARKS);
    if (!isWorkedOut) {
      said.set(one.subject.value, [...(said.get(one.subject.value) ?? []), one]);
    }
  }
  return said;
}

/** The words for what a plan is, or a part that says so of itself. */
function typesOf(own: readonly Quad[], { terms, faults }: Walk): readonly FieldValue[] {
  return own
    .filter(({ predicate }) => predicate.value === RDF_TYPE)
    .flatMap(({ object }) => {
      const word = terms.words.get(object.value);
      if (word === undefined) {
        faults.push(`The type <${object.value}> has no word in the context. Give one that has.`);
        return [];
      }
      return [word];
    });
}

/** One value stands by itself, and several are a list, which is the shortest that a page can say it. */
const together = (values: readonly FieldValue[]): FieldValue =>
  values.length === 1 && values[0] !== undefined ? values[0] : values;

/** The fields of a plan or of a part, in the order of the context, each part inside what holds it. */
function fieldsIn(
  address: string,
  walk: Walk,
  onPage: ReadonlySet<string>,
): Map<string, FieldValue> {
  const { terms, said, placed, faults } = walk;
  const out = new Map<string, FieldValue>([['id', idOf(address, faults)]]);
  if (placed.has(address)) {
    faults.push(
      `<${address}> stands in two places. Give each its own part, with an id of its own.`,
    );
    return out;
  }
  placed.add(address);
  const own = said.get(address) ?? [];
  const types = typesOf(own, walk);
  if (types.length > 0) {
    out.set('type', together(types));
  }
  for (const [property, field] of terms.fields) {
    const stated = own.filter(({ predicate }) => predicate.value === property);
    if (stated.length > 0 && !onPage.has(property)) {
      const values = stated.flatMap((one) =>
        fieldValue(one, field, {
          isHeld: terms.holding.has(property),
          faults,
          partAt: (part) => fieldsIn(part, walk, new Set()),
        }),
      );
      out.set(field.word, together(values));
    }
  }
  const unknown = own.filter(
    ({ predicate: { value } }) => value !== RDF_TYPE && !terms.fields.has(value),
  );
  for (const { predicate } of unknown) {
    faults.push(
      `<${predicate.value}> has no word in the context, so no page could say it. Use a term that has one, or take the statement out.`,
    );
  }
  return out;
}

/** Give each field that is said to be left empty as an empty list. */
function leaveEmpty(own: readonly Quad[], out: Map<string, FieldValue>, faults: string[]): void {
  for (const { object } of own.filter(({ predicate }) => predicate.value === LEFT_EMPTY)) {
    if (object.termType !== 'Literal' || out.has(object.value)) {
      faults.push(
        `\`leftEmpty\` names "${object.value}", which is no field that is left empty here. Name a field by its word, and give it no value.`,
      );
    } else {
      out.set(object.value, []);
    }
  }
}

/** Name what the file holds and the plan does not. */
function refuseUnplaced({ said, placed, faults }: Walk): void {
  for (const [address, [first]] of said) {
    if (!placed.has(address)) {
      const what =
        first?.subject.termType === 'BlankNode' ? 'A part with no address' : `<${address}>`;
      faults.push(
        `${what} is held by no plan here. Let the plan, or a part of it, hold it by a relationship that the ontology says holds a part, or take it out.`,
      );
    }
  }
}

/** The text of the page of the one plan that a file holds. */
function pageOf(plan: string, walk: Walk): string {
  const { terms, said, faults } = walk;
  const own = said.get(plan) ?? [];
  const front = fieldsIn(plan, walk, new Set([SUMMARY, LEFT_EMPTY, ...terms.headings.keys()]));
  leaveEmpty(own, front, faults);
  const body = bodyOf(own, terms, faults);
  refuseUnplaced(walk);
  // No line is folded, and no list is set in, so that the front matter is as short as it can be read.
  const yaml = stringify(front, { lineWidth: 0, indentSeq: false, singleQuote: true });
  return `---\n${yaml}---\n\n${body}\n`;
}

/** Whether statements that give no plan speak of one all the same, by a field that only a plan has. */
const isUntyped = (quads: readonly Quad[], { onlyInPlans }: PageTerms): boolean =>
  quads.some(({ predicate }) => onlyInPlans.has(predicate.value)) &&
  !quads.some(({ predicate, object }) => predicate.value === RDF_TYPE && RECORDS.has(object.value));

/** Each statement that says of something that it is a plan of some level. */
const levelsIn = (quads: readonly Quad[], { levels }: PageTerms): readonly Quad[] =>
  quads.filter(({ predicate, object }) => predicate.value === RDF_TYPE && levels.has(object.value));

/**
 * Say of a file of Turtle in a folder that is left out no more than of which levels its plans are:
 * it is counted there and not judged, whatever else is in it. Nothing where it speaks of no plan.
 */
export function typesFromTurtle({ path, text }: TextFile, terms: PageTerms): TextFile | undefined {
  const quads = readTurtle([{ path, text }]);
  const types = quads.ok
    ? levelsIn(quads.value, terms).flatMap(({ object }) => terms.words.get(object.value) ?? [])
    : [];
  return types.length === 0
    ? undefined
    : { path, text: `---\n${stringify({ type: [...new Set(types)] })}---\n` };
}

/**
 * Make the page of the plan that a file of Turtle holds, under the same path. Nothing where the
 * file speaks of no plan.
 *
 * @param place - the file as a person is told it, by which an error names it
 */
export function pageFromTurtle(
  { path, text }: TextFile,
  terms: PageTerms,
  place: string,
): Result<TextFile | undefined, CouldNotRunError> {
  const quads = readTurtle([{ path: place, text }]);
  if (!quads.ok) {
    return quads;
  }
  const refused = (faults: readonly string[]): Result<never, CouldNotRunError> =>
    err({ name: 'bad-plan', message: `${place}: ${[...new Set(faults)].join(' ')}` });
  const plans = new Set(levelsIn(quads.value, terms).map(({ subject }) => subject.value));
  const [plan, ...more] = plans;
  if (plan === undefined) {
    return isUntyped(quads.value, terms)
      ? refused([
          'It has a field that only a plan has, and no plan. Say of the plan of which level it is.',
        ])
      : ok(undefined);
  }
  if (more.length > 0) {
    return refused([`It holds ${String(plans.size)} plans. Give each plan a file of its own.`]);
  }
  const walk: Walk = { terms, said: writtenIn(quads.value), placed: new Set(), faults: [] };
  const page = pageOf(plan, walk);
  return walk.faults.length === 0 ? ok({ path, text: page }) : refused(walk.faults);
}
