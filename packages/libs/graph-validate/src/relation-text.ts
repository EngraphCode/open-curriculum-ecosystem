/**
 * Reads the text of a `CONSTRUCT` query as what it makes and what it asks.
 */

import { err, ok, type Result } from '@oaknational/result';

import { readQuery, type QueryPart } from './query-text.js';
import type { GraphError } from './types.js';

/** One statement that a relation makes of each row: two variables, and the address between them. */
export interface MadeStatement {
  readonly subject: string;
  readonly predicate: string;
  readonly object: string;
}

/** A relation, read. */
export interface RelationText {
  readonly makes: readonly [MadeStatement, ...MadeStatement[]];
  /** Every address that the query asks for, each whole. */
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

const isWord = (part: QueryPart | undefined, word: string): boolean =>
  part?.kind === 'word' && part.text.toLowerCase() === word;

const isVariable = (part: QueryPart | undefined): part is QueryPart =>
  part?.kind === 'mark' && /^[?$]./u.test(part.text);

/** The name of a variable, which `?a` and `$a` both have. */
const nameOf = ({ text }: QueryPart): string => text.slice(1);

type Prefixes = ReadonlyMap<string, string>;

/** The whole address that a part of a query stands for, where it stands for one. */
function addressOf({ kind, text }: QueryPart, prefixes: Prefixes): string | undefined {
  if (kind === 'address') {
    return text.slice(1, -1);
  }
  const at = kind === 'word' ? text.indexOf(':') : -1;
  const start = at === -1 ? undefined : prefixes.get(text.slice(0, at));
  // A prefix that is not declared stays as it is written, and so is no address that anybody declares.
  return at === -1 || text.startsWith('_:')
    ? undefined
    : (start ?? text.slice(0, at + 1)) + text.slice(at + 1);
}

/** The prefixes that a query opens with, and how many of its parts they are. */
function readPrefixes(code: readonly QueryPart[]): { prefixes: Prefixes; length: number } {
  const prefixes = new Map<string, string>();
  let length = 0;
  while (isWord(code[length], 'prefix')) {
    const [name, address] = code.slice(length + 1, length + 3);
    if (name?.text.endsWith(':') !== true || address?.kind !== 'address') {
      break;
    }
    prefixes.set(name.text.slice(0, -1), address.text.slice(1, -1));
    length += 3;
  }
  return { prefixes, length };
}

/** One statement between the braces, where its three parts are what they have to be. */
function madeOf(
  [subject, relation, object, stop]: readonly QueryPart[],
  prefixes: Prefixes,
): MadeStatement | undefined {
  const predicate = relation === undefined ? undefined : addressOf(relation, prefixes);
  const isEnded = stop === undefined || stop.text === '.';
  return isEnded && predicate !== undefined && isVariable(subject) && isVariable(object)
    ? { subject: nameOf(subject), predicate, object: nameOf(object) }
    : undefined;
}

/** Read the statements between the braces: three parts each, with a full stop between two. */
function readMade(
  parts: readonly QueryPart[],
  prefixes: Prefixes,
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

/** Every address that these parts of a query name. */
function addressesIn(parts: readonly QueryPart[], prefixes: Prefixes): ReadonlySet<string> {
  return new Set(
    parts.flatMap((part) => {
      const address = addressOf(part, prefixes);
      return address === undefined ? [] : [address];
    }),
  );
}

/** The variables of what is made, each once. */
const variablesOf = (makes: RelationText['makes']): readonly string[] => [
  ...new Set(makes.flatMap(({ subject, object }) => [subject, object])),
];

const textOf = (parts: readonly QueryPart[]): string => parts.map(({ text }) => text).join('');

/** Read the text of a relation, or say what is wrong with its form. */
export function readRelationText(text: string): Result<RelationText, GraphError> {
  const parts = readQuery(text);
  const code = parts.filter((part) => !isBlank(part));
  const { prefixes, length } = readPrefixes(code);
  const [form, open, ...after] = code.slice(length);
  const close = after.find((part) => part.text === '}');
  if (!isWord(form, 'construct') || open?.text !== '{' || close === undefined) {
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
    reads: addressesIn(asked, prefixes),
    select: `${[...before, 'SELECT DISTINCT', ...columns].join(' ')} ${textOf(asked)}`,
  });
}
