/**
 * What a shape may say here, term by term.
 *
 * The SHACL engine passes over what it does not know, and over much that is not
 * well formed, and then reports no fault. So the shapes are read by this table
 * first, and whatever it does not hold is refused.
 *
 * @see https://www.w3.org/TR/shacl/
 */

import type { Quad } from 'n3';

type Term = Quad['object'];

const SH = 'http://www.w3.org/ns/shacl#';
const XSD = 'http://www.w3.org/2001/XMLSchema#';

/** The whole address of a SHACL term. */
export function sh(name: string): string {
  return SH + name;
}

/**
 * Whether an address is one of SHACL's, or was meant to be. `https` in place of
 * `http` is a misspelling that the engine would pass over.
 */
export function isShacl(address: string): boolean {
  return /^https?:\/\/www\.w3\.org\/ns\/shacl/i.test(address);
}

/** The kinds of value that can be told from the value alone. */
interface ValueKind {
  readonly holds: (term: Term) => boolean;
  /** What the value has to be, as an error says it. */
  readonly said: string;
}

const NODE_KINDS: ReadonlySet<string> = new Set(
  ['IRI', 'BlankNode', 'Literal', 'BlankNodeOrIRI', 'BlankNodeOrLiteral', 'IRIOrLiteral'].map(sh),
);

function hasType(term: Term, ...types: readonly string[]): boolean {
  return term.termType === 'Literal' && types.includes(term.datatype.value);
}

function isText(term: Term): boolean {
  return hasType(term, `${XSD}string`) || (term.termType === 'Literal' && term.language !== '');
}

const DAY = String.raw`\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])`;
const TIME = String.raw`(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?`;
const ZONE = String.raw`(?:Z|[+-]\d\d:\d\d)?`;
const NUMBER = String.raw`[+-]?(?:\d+(?:\.\d*)?|\.\d+)`;
const EXPONENT = String.raw`(?:[eE][+-]?\d+)?`;

/** The types that a bound may have, each with the form of its values. */
const BOUNDS: ReadonlyMap<string, RegExp> = new Map(
  [
    ['integer', String.raw`[+-]?\d+`],
    ['decimal', NUMBER],
    ['double', NUMBER + EXPONENT],
    ['float', NUMBER + EXPONENT],
    ['date', DAY + ZONE],
    ['dateTime', `${DAY}T${TIME}${ZONE}`],
  ].map(([type, form]) => [`${XSD}${type}`, new RegExp(`^${form}$`)]),
);

function isBound(term: Term): boolean {
  return term.termType === 'Literal' && BOUNDS.get(term.datatype.value)?.test(term.value) === true;
}

/** The engine tries `u` first, and reads a pattern that fails with it in another way. */
function isPattern({ value }: Term): boolean {
  try {
    return value !== '' && new RegExp(value, 'u').unicode;
  } catch {
    return false;
  }
}

const ADDRESS: ValueKind = {
  holds: ({ termType }) => termType === 'NamedNode',
  said: 'an address',
};
const VALUE: ValueKind = {
  holds: ({ termType }) => termType === 'NamedNode' || termType === 'Literal',
  said: 'an address, a text or a number',
};
const COUNT: ValueKind = {
  holds: (term) => hasType(term, `${XSD}integer`) && /^\d+$/.test(term.value),
  said: 'a whole number',
};
const LIMIT: ValueKind = {
  holds: isBound,
  said: 'a number, a date or a time of a day, in the form of its type',
};

/**
 * A part of a shape that the reader has to follow. A shape that a new `'shape'`
 * row leads to reports nothing of its own, unless `reportingShapes` in `rules.ts`
 * follows that row too.
 */
type Followed = 'shape' | 'path';

/** One term that a shape may hold. */
export interface Row {
  /** What its value has to be. */
  readonly value: ValueKind | Followed;
  /** The value is a list of such values. */
  readonly list?: true;
  /** A shape may hold it more than once. */
  readonly many?: true;
  /** It demands nothing of a node. */
  readonly quiet?: true;
  /** It means nothing unless the shape holds one of each of these too. */
  readonly needs?: readonly (readonly string[])[];
  /** Why it may not stand beside a path. */
  readonly notByPath?: string;
}

const MANY_ADDRESSES: Row = { value: ADDRESS, many: true };
const TARGET: Row = { ...MANY_ADDRESSES, quiet: true };
const PER_PATH: Row = { value: COUNT, needs: [['path']] };

/** The terms that give a shape the nodes it checks. */
const TARGETS: ReadonlyMap<string, Row> = new Map([
  ['targetClass', TARGET],
  ['targetNode', { ...TARGET, value: VALUE }],
  ['targetSubjectsOf', TARGET],
  ['targetObjectsOf', TARGET],
]);

/** Every term that a shape may hold, by its name in SHACL. */
const ROWS: ReadonlyMap<string, Row> = new Map<string, Row>([
  ...TARGETS,
  ['severity', { value: ADDRESS, many: true, quiet: true }],
  ['message', { value: { holds: isText, said: 'a text' }, many: true, quiet: true }],
  ['path', { value: 'path', quiet: true }],
  ['minCount', PER_PATH],
  ['maxCount', PER_PATH],
  ['hasValue', { value: VALUE, many: true }],
  ['in', { value: VALUE, list: true }],
  ['class', MANY_ADDRESSES],
  ['datatype', { value: ADDRESS }],
  [
    'nodeKind',
    {
      value: {
        holds: ({ termType, value }) => termType === 'NamedNode' && NODE_KINDS.has(value),
        said: 'sh:IRI, sh:Literal, sh:BlankNode, or two of them, such as sh:BlankNodeOrIRI',
      },
    },
  ],
  ['minInclusive', { value: LIMIT }],
  ['maxInclusive', { value: LIMIT }],
  [
    'pattern',
    {
      value: {
        holds: (term) => isText(term) && isPattern(term),
        said: 'a text that is a regular expression, and not empty',
      },
    },
  ],
  ['node', { value: 'shape', many: true }],
  ['property', { value: 'shape', many: true }],
  ['not', { value: 'shape', many: true }],
  ['or', { value: 'shape', list: true, many: true }],
  ['xone', { value: 'shape', list: true, many: true }],
  [
    'and',
    {
      value: 'shape',
      list: true,
      many: true,
      notByPath: 'The engine misses faults there. Write sh:node [ sh:and ( ... ) ].',
    },
  ],
  [
    'qualifiedValueShape',
    { value: 'shape', needs: [['path'], ['qualifiedMinCount', 'qualifiedMaxCount']] },
  ],
  ['qualifiedMinCount', { ...PER_PATH, needs: [['qualifiedValueShape']] }],
  ['qualifiedMaxCount', { ...PER_PATH, needs: [['qualifiedValueShape']] }],
  [
    'closed',
    {
      value: {
        holds: (term) =>
          hasType(term, `${XSD}boolean`) && (term.value === 'true' || term.value === 'false'),
        said: 'true or false, with no quotes',
      },
    },
  ],
  ['ignoredProperties', { value: ADDRESS, list: true, quiet: true, needs: [['closed']] }],
]);

/** Whether an address is a term that gives a shape its nodes. */
export function isTarget(address: string): boolean {
  return address.startsWith(SH) && TARGETS.has(address.slice(SH.length));
}

/** The row of an address, where it has one. */
export function rowOf(address: string): Row | undefined {
  return address.startsWith(SH) ? ROWS.get(address.slice(SH.length)) : undefined;
}

/** Whether a statement of a shape demands anything of a node. */
export function demands({ predicate, object }: Quad): boolean {
  const row = rowOf(predicate.value);
  const isOff = predicate.value === sh('closed') && object.value === 'false';
  return row !== undefined && row.quiet !== true && !isOff;
}
