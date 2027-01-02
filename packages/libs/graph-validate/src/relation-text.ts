/**
 * Reads the text of a `CONSTRUCT` query as what it makes and what it asks.
 */

import { err, ok, type Result } from '@oaknational/result';

import { addressesIn, addressOf, isWord, readOpening } from './query-addresses.js';
import { readQuery, type QueryPart } from './query-text.js';
import type { GraphError } from './types.js';

/** The property that says what a node is. A query may write it as the word `a`. */
export const RDF_TYPE = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type';

/** One statement that a relation makes of each row: two variables, and the address between them. */
interface MadeStatement {
  readonly subject: string;
  readonly predicate: string;
  readonly object: string;
}

/** A relation, read. */
export interface RelationText {
  readonly makes: readonly [MadeStatement, ...MadeStatement[]];
  /** Every address that the query asks for, each whole. The word `a` is that of `rdf:type`. */
  readonly reads: ReadonlySet<string>;
  /** The query as a `SELECT` of the variables of what it makes. */
  readonly select: string;
}

const FORM =
  'Write its PREFIX lines, then CONSTRUCT { ... } and WHERE { ... }. In the first braces each statement is a variable, the address of a relation, and a variable, with a full stop after it.';

const badForm = (what: string): Result<never, GraphError> =>
  err({ name: 'bad-relation', message: `It ${what}. ${FORM}` });

/** Whether a part is a comment or white space. A text is neither, though it is an aside too. */
const isBlank = ({ kind, text }: QueryPart): boolean => kind === 'aside' && /^[\s#]/u.test(text);

const isVariable = (part: QueryPart | undefined): part is QueryPart =>
  part?.kind === 'mark' && /^[?$]./u.test(part.text);

/** The name of a variable, which `?a` and `$a` both have. */
const nameOf = ({ text }: QueryPart): string => text.slice(1);

/** Whether a part is the word that stands for `rdf:type`, which is so in small letters only. */
const isTypeWord = ({ kind, text }: QueryPart): boolean => kind === 'word' && text === 'a';

/** The address of a property, where a part stands for one. */
const propertyOf = (part: QueryPart, prefixes: ReadonlyMap<string, string>): string | undefined =>
  isTypeWord(part) ? RDF_TYPE : addressOf(part, prefixes);

/** One statement between the braces, where its three parts are what they have to be. */
function madeOf(
  [subject, relation, object, stop]: readonly QueryPart[],
  prefixes: ReadonlyMap<string, string>,
): MadeStatement | undefined {
  const predicate = relation === undefined ? undefined : propertyOf(relation, prefixes);
  const isEnded = stop === undefined || stop.text === '.';
  return isEnded && predicate !== undefined && isVariable(subject) && isVariable(object)
    ? { subject: nameOf(subject), predicate, object: nameOf(object) }
    : undefined;
}

/** Read the statements between the braces: three parts each, with a full stop between two. */
function readMade(
  parts: readonly QueryPart[],
  prefixes: ReadonlyMap<string, string>,
): Result<RelationText['makes'], GraphError> {
  const made: MadeStatement[] = [];
  for (let at = 0; at < parts.length; at += 4) {
    const statement = madeOf(parts.slice(at, at + 4), prefixes);
    if (statement === undefined) {
      return badForm('makes something else than statements between two variables');
    }
    made.push(statement);
  }
  const [first, ...rest] = made;
  return first === undefined ? badForm('makes no statement') : ok([first, ...rest]);
}

/** The variables of what is made, each once. */
const variablesOf = (makes: RelationText['makes']): readonly string[] => [
  ...new Set(makes.flatMap(({ subject, object }) => [subject, object])),
];

const textOf = (parts: readonly QueryPart[]): string => parts.map(({ text }) => text).join('');

/** Every address that these parts ask for. */
const readsOf = (
  asked: readonly QueryPart[],
  prefixes: ReadonlyMap<string, string>,
): ReadonlySet<string> =>
  new Set([
    ...addressesIn(asked, prefixes),
    ...asked.filter((part) => isTypeWord(part)).map(() => RDF_TYPE),
  ]);

/** Read the text of a relation, or say what is wrong with its form. */
export function readRelationText(text: string): Result<RelationText, GraphError> {
  const parts = readQuery(text);
  const code = parts.filter((part) => !isBlank(part));
  const { prefixes, base, length } = readOpening(code);
  const [form, open, ...after] = code.slice(length);
  const close = after.find((part) => part.text === '}');
  // An address that hangs on a base would not be known for what it is.
  if (
    base !== undefined ||
    !isWord(form, 'construct') ||
    open?.text !== '{' ||
    close === undefined
  ) {
    return badForm('does not open so');
  }
  const makes = readMade(after.slice(0, after.indexOf(close)), prefixes);
  if (!makes.ok) {
    return makes;
  }
  const asked = parts.slice(parts.indexOf(close) + 1);
  const variables = variablesOf(makes.value);
  const unasked = variables.find(
    (name) => !asked.some((part) => isVariable(part) && nameOf(part) === name),
  );
  if (unasked !== undefined) {
    return badForm(`makes a statement of ?${unasked}, and does not ask for it`);
  }
  const before = code.slice(0, length).map((part) => part.text);
  const columns = variables.map((name) => `?${name}`);
  return ok({
    makes: makes.value,
    reads: readsOf(asked, prefixes),
    select: `${[...before, 'SELECT DISTINCT', ...columns].join(' ')} ${textOf(asked)}`,
  });
}
