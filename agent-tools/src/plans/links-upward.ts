/**
 * The links by which a plan names what is above it: what it serves, and the criterion that it restores.
 *
 * @packageDocumentation
 */

import type { PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import type { PlanningGraph } from './build-graph.js';
import { PLAN } from './vocabulary.js';

/** The fields by which a plan names one above it. */
const UPWARD: ReadonlySet<string> = new Set([`${PLAN}serves`, `${PLAN}restores`]);

/** What a link leads to: another plan, or a criterion of one. */
export const LEADS_TO: ReadonlySet<string> = new Set([`${PLAN}toPlan`, `${PLAN}toCriterion`]);

/** A file, and the address of something that it names above it. */
interface LinkUpward {
  readonly from: PlanOrigin;
  readonly to: string;
}

/** Each address that a file names above it, by itself or through a link, also one that stands in no file. */
export function linksUpward({
  stated,
  origins,
}: Pick<PlanningGraph, 'stated' | 'origins'>): readonly LinkUpward[] {
  const leads = new Map<string, readonly string[]>();
  for (const { subject, predicate, object } of stated) {
    if (LEADS_TO.has(predicate.value)) {
      leads.set(subject.value, [...(leads.get(subject.value) ?? []), object.value]);
    }
  }
  return stated
    .filter(({ predicate }) => UPWARD.has(predicate.value))
    .flatMap(({ subject, object }) => {
      const from = origins.get(subject.value);
      return from === undefined
        ? []
        : [object.value, ...(leads.get(object.value) ?? [])].map((to) => ({ from, to }));
    });
}
