/**
 * The parts of a rule that is a shape, taken out as statements.
 *
 * @packageDocumentation
 */

import { literal, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';

import { RDF_FIRST, RDF_REST, SHACL } from '../vocabulary.js';
import type { NotMade, Part } from './part.js';
import { isTerm, keyOf, NOWHERE, show, statementsOf, without } from './shape-statements.js';

/** The terms of SHACL that are parts. Of one that joins shapes, such as `sh:or`, each member is. */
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
  'not',
]);

/** The terms whose value is a list of which each member is a part. */
const LISTS: ReadonlySet<string> = new Set(['or', 'xone', 'and', 'in']);

const COUNTS: ReadonlySet<string> = new Set([
  'minCount',
  'maxCount',
  'minLength',
  'maxLength',
  'qualifiedMinCount',
  'qualifiedMaxCount',
]);

const BOUNDS: ReadonlySet<string> = new Set([
  'minInclusive',
  'maxInclusive',
  'minExclusive',
  'maxExclusive',
]);

/** One statement of a rule, with what is said of it. */
interface Place {
  readonly rule: string;
  readonly statements: readonly Quad[];
  readonly statement: Quad;
  /** The name of its term in SHACL. */
  readonly term: string;
  /** The path that it is about, as ` on <path>`, or nothing. */
  readonly on: string;
}

/** The rule with another statement in the place of one. */
const withOther = ({ rule, statements }: Place, one: Quad, other: Quad): Part['without'] => ({
  shapes: statementsOf(
    rule,
    statements.map((statement) => (statement === one ? other : statement)),
  ),
  ruleQueries: [],
});

/** The whole statement. */
function wholePart({ rule, statements, statement, term, on }: Place): readonly Part[] {
  return KINDS.has(term)
    ? [
        {
          kind: term,
          says: `sh:${term} ${show(statement.object, statements)}${on}`,
          without: { shapes: without(rule, statements, statement), ruleQueries: [] },
        },
      ]
    : [];
}

/**
 * A limit once one higher and once one lower.
 *
 * @remarks No count is under 0, so one of 0 is only moved up. A least count of 1 is only moved up
 * too, since one of 0 demands nothing: that is the count taken out, which is tried as a whole part.
 */
function limitParts(place: Place): readonly (Part | NotMade)[] {
  const { statement, term, on } = place;
  const { subject, predicate, object } = statement;
  if (!COUNTS.has(term) && !BOUNDS.has(term)) {
    return [];
  }
  const says = `sh:${term} ${object.value}`;
  if (object.termType !== 'Literal' || !/^[+-]?\d+$/u.test(object.value)) {
    const notTried = 'It is no whole number, so it has no number one higher or one lower.';
    return [{ kind: 'limit', says: `${says}${on}`, notTried }];
  }
  const { datatype } = object;
  const value = Number(object.value);
  const least = /^(?:min|qualifiedMin)/u.test(term) ? 1 : 0;
  return [value + 1, value - 1]
    .filter((moved) => BOUNDS.has(term) || moved >= least)
    .map((moved) => ({
      kind: 'limit',
      says: `${says} read as ${String(moved)}${on}`,
      without: withOther(
        place,
        statement,
        quad(subject, predicate, literal(String(moved), datatype)),
      ),
    }));
}

/**
 * Each member of a list, by itself.
 *
 * @remarks An empty list is refused by the reader of shapes. So where a value is the only one of an
 * `sh:in`, an address that no case has takes its place, which lets as little through. A shape that
 * is the only one of its list leaves an empty list, and is named as not tried.
 */
function memberParts(place: Place): readonly Part[] {
  const { statement, statements, term, on } = place;
  const parts: Part[] = [];
  // The statement that leads to the member: the term itself, and then the rest of the one before.
  let link: Quad | undefined = LISTS.has(term) ? statement : undefined;
  while (link !== undefined) {
    const { subject, predicate, object } = link;
    const own = statements.filter((one) => keyOf(one.subject) === keyOf(object));
    const first = own.find((one) => one.predicate.value === RDF_FIRST);
    const rest = own.find((one) => one.predicate.value === RDF_REST);
    if (first === undefined || rest === undefined) {
      break;
    }
    const isOnly = link === statement && rest.object.termType === 'NamedNode';
    parts.push({
      kind: `member of ${term}`,
      says: `${show(first.object, statements)} in sh:${term}${on}`,
      without:
        isOnly && term === 'in'
          ? withOther(place, first, quad(first.subject, first.predicate, NOWHERE))
          : withOther(place, link, quad(subject, predicate, rest.object)),
    });
    link = rest;
  }
  return parts;
}

/** Every part of the rule with this address, each beside the others of its statement. */
export function partsOfShape(rule: string, shapes: readonly Quad[]): readonly (Part | NotMade)[] {
  const statements = statementsOf(rule, shapes);
  return statements.flatMap((statement) => {
    const { subject, predicate } = statement;
    const term = predicate.value.startsWith(SHACL) ? predicate.value.slice(SHACL.length) : '';
    const path = statements.find(
      (other) => keyOf(other.subject) === keyOf(subject) && isTerm(other, 'path'),
    );
    const on = path === undefined ? '' : ` on ${show(path.object, statements)}`;
    const place = { rule, statements, statement, term, on };
    return [...wholePart(place), ...limitParts(place), ...memberParts(place)];
  });
}
