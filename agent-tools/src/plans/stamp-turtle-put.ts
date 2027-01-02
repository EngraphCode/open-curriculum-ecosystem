/**
 * What is given to a plan in Turtle, put into the text of its file: only that, and every other
 * character left as it was.
 *
 * @packageDocumentation
 */

import type { Quad, Term } from '@oaknational/graph-core/term';
import { err, ok, type Result } from '@oaknational/result';

import { readTurtle } from './read-turtle.js';
import { edited, TO_BE_GIVEN, type Edit, type Fault } from './stamp-edit.js';
import { layoutOf, typedLike, type Address, type Layout } from './stamp-turtle-text.js';
import { PLAN, PLAN_BASE, RDF_TYPE, VERSION_BASE } from './vocabulary.js';

/** The relationship of a plan to its version. */
export const HAS_VERSION = `${PLAN}hasVersion`;
/** The relationship of an agreement to the version that is agreed. */
export const AGREES_TO = `${PLAN}agreesTo`;
/** The version of an agreement that asks for one. */
export const NEW_VERSION = VERSION_BASE + TO_BE_GIVEN;

/** What is written into a file. */
export interface Given {
  /** The address of the plan. */
  readonly plan: string;
  /** The version of its own, where it is to have another. */
  readonly own: string | undefined;
  /** The id of a job card, where it is to have another. */
  readonly id: string | undefined;
  /** The version for each agreement that asks for one, by its address. */
  readonly agreed: ReadonlyMap<string, string>;
}

/** Where a version goes that the plan does not have: after its type, set in as that is. */
function afterType(
  { statements }: Layout,
  text: string,
  plan: string,
  own: string,
): readonly Edit[] {
  const ofType = statements.find(
    ({ subject, property }) => subject === plan && property.address === RDF_TYPE,
  )?.property;
  const last = statements.findLast(({ property }) => property.from === ofType?.from)?.value;
  if (ofType === undefined || last === undefined) {
    return [];
  }
  const before = text.slice(0, ofType.from);
  const space = before.slice(before.trimEnd().length);
  const version = `${typedLike(ofType, PLAN, 'hasVersion')} ${typedLike(ofType, VERSION_BASE, own)}`;
  return [{ from: last.to, to: last.to, text: ` ;${space === '' ? ' ' : space}${version}` }];
}

/** Where in the text each thing that is given goes. */
function editsFor(layout: Layout, text: string, { plan, own, id, agreed }: Given): readonly Edit[] {
  const put = (at: Address, start: string, name: string): Edit => ({
    from: at.from,
    to: at.to,
    text: typedLike(at, start, name),
  });
  const ofAgreements = layout.statements.flatMap(({ subject, property, value }) => {
    const version = agreed.get(subject);
    return version !== undefined && property.address === AGREES_TO && value?.address === NEW_VERSION
      ? [put(value, VERSION_BASE, version)]
      : [];
  });
  const ofCard =
    id === undefined
      ? []
      : layout.addresses
          .filter(({ address }) => address === plan)
          .map((at) => put(at, PLAN_BASE, id));
  if (own === undefined) {
    return [...ofAgreements, ...ofCard];
  }
  const versions = layout.statements.flatMap(({ subject, property, value }) =>
    subject === plan && property.address === HAS_VERSION && value !== undefined
      ? [put(value, VERSION_BASE, own)]
      : [],
  );
  return [
    ...ofAgreements,
    ...ofCard,
    ...(versions.length > 0 ? versions : afterType(layout, text, plan, own)),
  ];
}

/** A statement by its values, each spelled so that two are the same only where they say the same. */
type Spelled = readonly [subject: string, property: string, value: string];

const address = (value: string): string => `<${value}>`;

/** The statements in one spelling, in which a node with no name is known by its turn in the file. */
function spelled(quads: readonly Quad[]): readonly Spelled[] {
  const turns = new Map<string, string>();
  const spell = (term: Term): string => {
    if (term.termType === 'Literal') {
      return JSON.stringify([term.value, term.datatype.value, term.language]);
    }
    if (term.termType === 'NamedNode') {
      return address(term.value);
    }
    const turn = turns.get(term.value) ?? `_:${String(turns.size)}`;
    turns.set(term.value, turn);
    return turn;
  };
  return quads.map(({ subject, predicate, object }) => [
    spell(subject),
    spell(predicate),
    spell(object),
  ]);
}

/** What the file is to say once this is given: what it said, and nothing else that is new. */
function withGiven(before: readonly Spelled[], given: Given): readonly Spelled[] {
  const { plan, own, id, agreed } = given;
  const agreements = new Map([...agreed].map(([one, version]) => [address(one), version]));
  const after = before.map(([subject, property, value]): Spelled => {
    const version = agreements.get(subject);
    return version !== undefined &&
      property === address(AGREES_TO) &&
      value === address(NEW_VERSION)
      ? [subject, property, address(VERSION_BASE + version)]
      : [subject, property, value];
  });
  const moved = (one: string): string =>
    id !== undefined && one === address(plan) ? address(PLAN_BASE + id) : one;
  const named = ([subject, property, value]: Spelled): Spelled => [
    moved(subject),
    property,
    moved(value),
  ];
  if (own === undefined) {
    return after.map(named);
  }
  const isOwnVersion = ([subject, property]: Spelled): boolean =>
    subject === address(plan) && property === address(HAS_VERSION);
  return [
    ...after.filter((one) => !isOwnVersion(one)),
    [address(plan), address(HAS_VERSION), address(VERSION_BASE + own)] as const,
  ].map(named);
}

/** Whether two files say the same. */
function isSame(some: readonly Spelled[], others: readonly Spelled[]): boolean {
  const spell = (one: Spelled): string => JSON.stringify(one);
  const [a, b] = [new Set(some.map(spell)), new Set(others.map(spell))];
  return a.size === b.size && [...a].every((one) => b.has(one));
}

/** The parser takes some forms in which the search finds no place, or one that means something else. */
const NO_PLACE: Fault = {
  name: 'no-place',
  message:
    'The new version cannot be put into the text without a change to something else, so the file is as it was. Say what the plan is, its `hasVersion`, and the `agreesTo` of an agreement that asks for a version, each in a plain statement about the address of its subject, in no named graph and with no annotation. Where the file has a `@base`, write each address whole or by a prefix.',
};

/** Put what is given into the text, and see that the file then says that and no more. */
export function putInText(
  text: string,
  before: readonly Quad[],
  given: Given,
): Result<string, Fault> {
  const layout = layoutOf(text);
  if (!layout.ok) {
    return err({ name: 'bad-turtle', message: layout.error.message });
  }
  const after = edited(text, editsFor(layout.value, text, given));
  const read = readTurtle([{ path: '', text: after }]);
  return read.ok && isSame(spelled(read.value), withGiven(spelled(before), given))
    ? ok(after)
    : err(NO_PLACE);
}
