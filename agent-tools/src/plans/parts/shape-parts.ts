/**
 * The parts of a rule that is a shape, taken out as statements.
 *
 * @packageDocumentation
 */

import { blankNode, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';

import { RDF_FIRST, RDF_REST, RDF_TYPE, SHACL } from '../vocabulary.js';
import type { Part } from './part.js';

/** The terms of SHACL that are parts. The ones that only join shapes, such as `sh:or`, are not. */
const KINDS: ReadonlySet<string> = new Set([
  'minCount',
  'maxCount',
  'pattern',
  'class',
  'datatype',
  'nodeKind',
  'in',
  'hasValue',
  'minInclusive',
  'maxInclusive',
  'minExclusive',
  'maxExclusive',
  'minLength',
  'maxLength',
  'qualifiedMinCount',
  'qualifiedMaxCount',
  'closed',
]);

/** What means nothing without one of the terms beside it. */
const COMPANIONS: readonly (readonly [string, readonly string[]])[] = [
  ['ignoredProperties', ['closed']],
  ['qualifiedValueShape', ['qualifiedMinCount', 'qualifiedMaxCount']],
];

/** Labels that no parser gives, for the demand that every node meets. */
const FREE = blankNode('part-taken-out');
const NOWHERE = namedNode('urn:oce:no-such-node');

/** A demand that every node meets, since a shape that demands nothing is refused. */
const demandsNothing = (shape: Quad['subject']): readonly Quad[] => [
  quad(shape, namedNode(`${SHACL}not`), FREE),
  quad(FREE, namedNode(`${SHACL}hasValue`), NOWHERE),
];

const keyOf = ({ termType, value }: Quad['object']): string => `${termType} ${value}`;

/** The statements of a rule, and of all that it leads to. */
export function statementsOf(rule: string, shapes: readonly Quad[]): readonly Quad[] {
  const bySubject = new Map<string, Quad[]>();
  for (const statement of shapes) {
    const key = keyOf(statement.subject);
    const own = bySubject.get(key) ?? [];
    own.push(statement);
    bySubject.set(key, own);
  }
  const met = new Set([keyOf(namedNode(rule))]);
  const found: Quad[] = [];
  // A set gives the entries that are added while it is walked, each one time.
  for (const key of met) {
    for (const statement of bySubject.get(key) ?? []) {
      found.push(statement);
      met.add(keyOf(statement.object));
    }
  }
  return found;
}

const isTerm = ({ predicate }: Quad, name: string): boolean =>
  predicate.value === `${SHACL}${name}`;

/** The rule without one statement, and without what only that statement gave a meaning. */
function without(rule: string, statements: readonly Quad[], gone: Quad): readonly Quad[] {
  const left = statements.filter((statement) => statement !== gone);
  const own = left.filter(({ subject }) => keyOf(subject) === keyOf(gone.subject));
  const idle = COMPANIONS.filter(
    ([, needs]) => !needs.some((name) => own.some((statement) => isTerm(statement, name))),
  ).map(([name]) => name);
  const kept = left.filter(
    (statement) => !own.includes(statement) || !idle.some((name) => isTerm(statement, name)),
  );
  return statementsOf(rule, [...kept, ...demandsNothing(gone.subject)]);
}

/** A term as a person reads it: a list or a path by its members, an address by its name. */
function show(term: Quad['object'], statements: readonly Quad[]): string {
  if (term.termType === 'Literal') {
    return JSON.stringify(term.value);
  }
  if (term.termType === 'NamedNode') {
    return term.value.slice(Math.max(term.value.lastIndexOf('#'), term.value.lastIndexOf('/')) + 1);
  }
  const own = statements.filter(({ subject }) => keyOf(subject) === keyOf(term));
  const first = own.find(({ predicate }) => predicate.value === RDF_FIRST);
  const rest = own.find(({ predicate }) => predicate.value === RDF_REST);
  if (first !== undefined && rest !== undefined) {
    const more = rest.object.termType === 'BlankNode' ? ` ${show(rest.object, statements)}` : '';
    return `${show(first.object, statements)}${more}`;
  }
  return own
    .filter(({ predicate }) => predicate.value !== RDF_TYPE)
    .map(({ predicate, object }) => `${show(predicate, statements)} ${show(object, statements)}`)
    .join(' ');
}

/** Every part of the rule with this address, in the order of its file. */
export function partsOfShape(rule: string, shapes: readonly Quad[]): readonly Part[] {
  const statements = statementsOf(rule, shapes);
  return statements.flatMap((statement) => {
    const { subject, predicate, object } = statement;
    const kind = predicate.value.startsWith(SHACL) ? predicate.value.slice(SHACL.length) : '';
    if (!KINDS.has(kind)) {
      return [];
    }
    const path = statements.find(
      (other) => keyOf(other.subject) === keyOf(subject) && isTerm(other, 'path'),
    );
    const on = path === undefined ? '' : ` on ${show(path.object, statements)}`;
    return [
      {
        kind,
        says: `sh:${kind} ${show(object, statements)}${on}`,
        without: { shapes: without(rule, statements, statement), ruleQueries: [] },
      },
    ];
  });
}
