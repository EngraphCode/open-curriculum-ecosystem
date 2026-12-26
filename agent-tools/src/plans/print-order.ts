/**
 * The order in which faults are printed: what may be the cause of others stands first.
 *
 * A plan stands before each plan that it is above, by `serves` or by the criterion that the other
 * `restores`, at any depth. No rule is run for it: the links of the graph give it.
 *
 * @packageDocumentation
 */

import type { PlanningGraph } from './build-graph.js';
import type { PlanFault } from './check-plans.js';
import { inOrder } from './in-order.js';
import { fileOf } from './places.js';
import { PLAN, RDF_TYPE, RDFS_SUB_CLASS_OF, RULE_BASE } from './vocabulary.js';

/** The fields by which a plan names one above it. */
const UPWARD: ReadonlySet<string> = new Set([`${PLAN}serves`, `${PLAN}restores`]);
/** What a link leads to: another plan, or a criterion of one. */
const LEADS_TO: ReadonlySet<string> = new Set([`${PLAN}toPlan`, `${PLAN}toCriterion`]);

type Ordered = Pick<PlanningGraph, 'stated' | 'origins' | 'wholes'>;

/** Every plan by its file, with the number of its level, the highest first. */
function levelsOf({ stated, origins, wholes }: Ordered): ReadonlyMap<string, number> {
  // The ontology declares the levels from the vision down.
  const levels = stated
    .filter(
      ({ predicate, object }) =>
        predicate.value === RDFS_SUB_CLASS_OF && object.value === `${PLAN}Plan`,
    )
    .map(({ subject }) => subject.value);
  return new Map(
    stated.flatMap(({ subject, predicate, object }) => {
      const origin = wholes.has(subject.value) ? origins.get(subject.value) : undefined;
      const level = predicate.value === RDF_TYPE ? levels.indexOf(object.value) : -1;
      return origin === undefined || level === -1 ? [] : [[fileOf(origin), level] as const];
    }),
  );
}

/** The files that each file names above it, by itself or through a link. */
function aboveOf({ stated, origins }: Ordered): ReadonlyMap<string, readonly string[]> {
  const leads = new Map<string, readonly string[]>();
  for (const { subject, predicate, object } of stated) {
    if (LEADS_TO.has(predicate.value)) {
      leads.set(subject.value, [...(leads.get(subject.value) ?? []), object.value]);
    }
  }
  const above = new Map<string, readonly string[]>();
  for (const { subject, object } of stated.filter((one) => UPWARD.has(one.predicate.value))) {
    const origin = origins.get(subject.value);
    if (origin !== undefined) {
      const named = [object.value, ...(leads.get(object.value) ?? [])]
        .map((address) => origins.get(address))
        .flatMap((other) => (other === undefined ? [] : [fileOf(other)]));
      above.set(fileOf(origin), [...(above.get(fileOf(origin)) ?? []), ...named]);
    }
  }
  return above;
}

/**
 * How far down each plan stands: one further than the lowest plan above it, or, where none is there,
 * the place of its level. In a ring of plans the one that is reached first is left out of what is above.
 */
function depthsOf(graph: Ordered): ReadonlyMap<string, number> {
  const levels = levelsOf(graph);
  const above = aboveOf(graph);
  const depths = new Map<string, number>();
  const onTheWay = new Set<string>();
  const depthOf = (file: string): number => {
    const known = depths.get(file);
    if (known !== undefined) {
      return known;
    }
    onTheWay.add(file);
    const others = (above.get(file) ?? []).filter((one) => levels.has(one) && !onTheWay.has(one));
    const depth =
      others.length === 0 ? (levels.get(file) ?? 0) : Math.max(...others.map(depthOf)) + 1;
    onTheWay.delete(file);
    depths.set(file, depth);
    return depth;
  };
  [...levels.keys()].toSorted(inOrder).forEach(depthOf);
  return depths;
}

/** The rules that follow a link, so that what they find may come from another plan. */
const rulesOverLinks = ({ stated }: Ordered): ReadonlySet<string> =>
  new Set(
    stated
      .filter(
        ({ predicate, object }) =>
          predicate.value === `${PLAN}namesTerm` && LEADS_TO.has(object.value),
      )
      .map(({ subject }) => subject.value),
  );

/**
 * Put faults in order: those of no file, then those of the plans from the top down, then those of
 * other files. At one depth the level decides, then the name of the file. Of one plan, what is wrong
 * in its own fields stands before what a rule finds through a link.
 */
export function inPrintOrder(
  faults: readonly PlanFault[],
  graph: Ordered,
  lineOf: (fault: PlanFault) => string,
): readonly PlanFault[] {
  const levels = levelsOf(graph);
  const depths = depthsOf(graph);
  const overLinks = rulesOverLinks(graph);
  const files = new Set([...graph.origins.values()].map(fileOf));
  const keyed = faults.map((fault) => {
    const { place, rule } = fault;
    const last = files.has(place) ? Number.MAX_SAFE_INTEGER : -1;
    const numbers = [
      depths.get(place) ?? last,
      levels.get(place) ?? last,
      Number(overLinks.has(`${RULE_BASE}${rule}`)),
    ] as const;
    return { fault, place, numbers, line: lineOf(fault) };
  });
  return keyed
    .toSorted(
      (a, b) =>
        a.numbers[0] - b.numbers[0] ||
        a.numbers[1] - b.numbers[1] ||
        inOrder(a.place, b.place) ||
        a.numbers[2] - b.numbers[2] ||
        inOrder(a.line, b.line),
    )
    .map(({ fault }) => fault);
}
