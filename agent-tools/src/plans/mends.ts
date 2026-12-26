/**
 * The mends of a plan that are tried: another level for it, or another plan for it to serve.
 *
 * @packageDocumentation
 */

import { blankNode, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';

import { PLAN, RDF_TYPE, RDFS_SUB_CLASS_OF } from './vocabulary.js';

const SERVES = `${PLAN}serves`;
const TO_PLAN = `${PLAN}toPlan`;

/** The word that a plan has for what a mend changes, and the statements of the graph after it. */
export interface Mend {
  readonly word: 'type' | 'serves';
  readonly stated: readonly Quad[];
}

const isOf = ({ subject, predicate }: Quad, address: string, property: string): boolean =>
  subject.value === address && predicate.value === property;

/** Each level, with the first plan of it, where there is one. */
function levelsOf(stated: readonly Quad[]): ReadonlyMap<string, string | undefined> {
  const levels = stated.filter(
    ({ predicate, object }) =>
      predicate.value === RDFS_SUB_CLASS_OF && object.value === `${PLAN}Plan`,
  );
  return new Map(
    levels.map(({ subject: { value: level } }) => [
      level,
      stated.find(({ predicate, object }) => predicate.value === RDF_TYPE && object.value === level)
        ?.subject.value,
    ]),
  );
}

/** The plan with each level in the place of its own. */
function otherLevels(plan: string, stated: readonly Quad[], levels: Iterable<string>): Mend[] {
  const rest = stated.filter((statement) => !isOf(statement, plan, RDF_TYPE));
  return [...levels].map((level) => ({
    word: 'type',
    stated: [...rest, quad(namedNode(plan), namedNode(RDF_TYPE), namedNode(level))],
  }));
}

/** The plan serving a plan of each level, in the place of what it serves. */
function otherParents(
  plan: string,
  stated: readonly Quad[],
  parents: Iterable<string | undefined>,
  linkClass: string | undefined,
): Mend[] {
  const link = stated.find((statement) => isOf(statement, plan, SERVES))?.object;
  const held = link?.termType === 'NamedNode' ? link : blankNode('mended-link');
  const rest = stated.filter((statement) => !isOf(statement, held.value, TO_PLAN));
  const made =
    link !== undefined || linkClass === undefined
      ? []
      : [
          quad(namedNode(plan), namedNode(SERVES), held),
          quad(held, namedNode(RDF_TYPE), namedNode(linkClass)),
        ];
  return [...parents]
    .filter((parent) => parent !== undefined && parent !== plan)
    .map((parent) => ({
      word: 'serves',
      stated: [...rest, ...made, quad(held, namedNode(TO_PLAN), namedNode(parent ?? plan))],
    }));
}

/** A plan, and the plans that stand under it at any depth. */
export function withUnder(plan: string, stated: readonly Quad[]): ReadonlySet<string> {
  const under = new Set([plan]);
  // A set gives the entries that are added while it is walked, each one time.
  for (const above of under) {
    const links = new Set(
      stated
        .filter(({ predicate, object }) => predicate.value === TO_PLAN && object.value === above)
        .map(({ subject }) => subject.value),
    );
    for (const { subject, predicate, object } of stated) {
      if (predicate.value === SERVES && links.has(object.value)) {
        under.add(subject.value);
      }
    }
  }
  return under;
}

/** Every mend of a plan that is tried. */
export function mendsOf(
  plan: string,
  stated: readonly Quad[],
  classes: ReadonlyMap<string, string>,
): readonly Mend[] {
  const levels = levelsOf(stated);
  return [
    ...otherLevels(plan, stated, levels.keys()),
    ...otherParents(plan, stated, levels.values(), classes.get(SERVES)),
  ];
}
