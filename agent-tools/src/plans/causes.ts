/**
 * Which faults follow from another: those that one mend of one plan ends, by trying it.
 *
 * @remarks A mend is another level for a plan, or another plan for it to serve. It is made in the
 * graph alone, and the rules are run again. Where faults end and none begins, the fault that stands in
 * the mended plan is the cause of the others.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import { ruleName, withStated, type PlanningGraph, type PlanningOntology } from './build-graph.js';
import { findFaults, type PlanFault, type RulesError } from './check-plans.js';
import { inOrder } from './in-order.js';
import { mendsOf, withUnder, type Mend } from './mends.js';
import { fileOf } from './places.js';

/** The cause of each fault that has one. */
export type Causes = ReadonlyMap<PlanFault, PlanFault>;

const nameOf = ({ rule, place, part, message }: PlanFault): string =>
  JSON.stringify([rule, place, part, message]);

/** The ontology with none but the rules that found something. */
function only(faults: readonly PlanFault[], ontology: PlanningOntology): PlanningOntology {
  const names = new Set(faults.map(({ rule }) => rule));
  const ruleQueries = ontology.ruleQueries.filter(({ rule }) => names.has(ruleName(rule)));
  return {
    ...ontology,
    ruleQueries,
    shapes: names.size > ruleQueries.length ? ontology.shapes : [],
  };
}

/** What a mend ends, or nothing where a fault begins with it. */
async function endedBy(
  { stated }: Mend,
  faults: readonly PlanFault[],
  graph: PlanningGraph,
  ontology: PlanningOntology,
  now: string,
): Promise<Result<readonly PlanFault[], RulesError>> {
  const mended = withStated(graph, stated, ontology.relations);
  const found = mended.ok ? await findFaults(mended.value, ontology, now) : mended;
  if (!found.ok) {
    return found;
  }
  const left = new Set(found.value.map(nameOf));
  const before = new Set(faults.map(nameOf));
  return ok(
    [...left].every((name) => before.has(name))
      ? faults.filter((fault) => !left.has(nameOf(fault)))
      : [],
  );
}

/** The fault of a mended plan that speaks of what was mended, or else the first of them. */
function causeIn(own: readonly PlanFault[], word: Mend['word']): PlanFault | undefined {
  const sorted = own.toSorted((a, b) => inOrder(nameOf(a), nameOf(b)));
  return (
    sorted.find(({ field }) => field === word) ??
    sorted.find(({ message }) => message.includes(`\`${word}\``)) ??
    sorted[0]
  );
}

/** What the best mend of one plan ends, and which fault of the plan is the cause. */
interface Ended {
  readonly cause?: PlanFault;
  readonly ended: readonly PlanFault[];
}

/** Try every mend of one plan: first over the rules that its own faults break, and then over all of them. */
async function tryPlan(
  plan: string,
  own: readonly PlanFault[],
  faults: readonly PlanFault[],
  graph: PlanningGraph,
  ontology: PlanningOntology,
  now: string,
): Promise<Result<Ended, RulesError>> {
  let best: Ended = { ended: [] };
  for (const mend of mendsOf(plan, graph.stated, ontology.classes)) {
    const ofOwn = await endedBy(mend, faults, graph, only(own, ontology), now);
    const isHelp = !ofOwn.ok || ofOwn.value.some((fault) => own.includes(fault));
    const ended = isHelp ? await endedBy(mend, faults, graph, ontology, now) : ofOwn;
    if (!ended.ok) {
      return ended;
    }
    const cause = causeIn(
      own.filter((fault) => ended.value.includes(fault)),
      mend.word,
    );
    if (isHelp && cause !== undefined && ended.value.length > best.ended.length) {
      best = { cause, ended: ended.value };
    }
  }
  return ok(best);
}

/** A plan with faults of its own, and the faults of the plans under it. */
interface Faulty {
  readonly plan: string;
  readonly own: readonly PlanFault[];
  readonly below: readonly PlanFault[];
}

/** The plans that have a fault, the one with the most under it first. */
function plansWith(
  faults: readonly PlanFault[],
  { origins, stated, wholes }: PlanningGraph,
): readonly Faulty[] {
  const faultsOf = (plan: string): readonly PlanFault[] => {
    const origin = origins.get(plan);
    return origin === undefined ? [] : faults.filter(({ place }) => place === fileOf(origin));
  };
  return [...wholes]
    .map((plan) => ({ plan, own: faultsOf(plan) }))
    .filter(({ own }) => own.length > 0)
    .map((faulty) => ({ ...faulty, under: [...withUnder(faulty.plan, stated)] }))
    .toSorted((a, b) => b.under.length - a.under.length)
    .map(({ plan, own, under }) => ({
      plan,
      own,
      below: under.filter((other) => other !== plan).flatMap(faultsOf),
    }));
}

/** Whether a plan can explain a fault: one that breaks a single rule, with nothing wrong under it, cannot. */
const mayExplain = ({ own, below }: Omit<Faulty, 'plan'>): boolean =>
  own.length > 0 && (below.length > 0 || new Set(own.map(({ rule }) => rule)).size > 1);

/**
 * Find the faults that follow from another.
 *
 * The plans are tried from the top down, and a fault that has its cause is not looked at
 * again. So a fault has one cause, and a cause follows from nothing.
 */
export async function causesOf(
  faults: readonly PlanFault[],
  graph: PlanningGraph,
  ontology: PlanningOntology,
  now: string,
): Promise<Result<Causes, RulesError>> {
  const causes = new Map<PlanFault, PlanFault>();
  const settled = new Set<PlanFault>();
  const isLeft = (fault: PlanFault): boolean => !settled.has(fault);
  for (const { plan, ...all } of plansWith(faults, graph)) {
    const own = all.own.filter(isLeft);
    const tried = mayExplain({ own, below: all.below.filter(isLeft) })
      ? await tryPlan(plan, own, faults, graph, ontology, now)
      : ok<Ended>({ ended: [] });
    if (!tried.ok) {
      return tried;
    }
    const { cause, ended } = tried.value;
    for (const fault of ended.filter(isLeft)) {
      settled.add(fault);
      if (cause !== undefined && fault !== cause) {
        causes.set(fault, cause);
      }
    }
  }
  return ok(causes);
}
