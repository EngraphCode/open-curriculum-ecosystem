/**
 * One case judged twice by the same rules: with its plans as the pages that they are typed as, and with
 * each plan written as Turtle and read from that.
 *
 * @packageDocumentation
 */

import { isDeepStrictEqual } from 'node:util';

import { PLAN_FILE_ERROR_NAMES } from '@oaknational/graph-ingest/front-matter';

import type { PlanningOntology } from '../../build-graph.js';
import { checkPlans, type Found, type PlanFault } from '../../check-plans.js';
import { inOrder } from '../../in-order.js';
import { notOfPages } from '../case-differences.js';
import type { Change } from '../case-form.js';
import { putIdsOfFiles } from '../case-text.js';
import { layCase, type Ground, type LaidCase } from '../lay-case.js';
import type { Ontologies } from '../ontologies.js';
import { readMain } from '../read-main.js';
import { madeCase, type MadeCase } from './made-case.js';
import { judgeRaw } from './raw-graph.js';
import { inTurtle, type BaseTurtle, type InTurtle } from './read-back.js';

/** What is found in a set, by names in which a page and its Turtle are one file. */
interface Judged {
  readonly faults: readonly string[];
  readonly toReview: readonly string[];
  readonly messages: readonly string[];
}

/** How a case is judged in its two forms. Where a set could not be judged, the reason stands in the place of what was found. */
export type Compared =
  | { readonly outcome: 'not run'; readonly why: string }
  | {
      readonly outcome: 'not converted';
      readonly why: readonly string[];
      readonly old: Judged | string;
    }
  | {
      readonly outcome: 'same' | 'differs';
      readonly isSaidSame: boolean;
      readonly lost: readonly string[];
      readonly made: MadeCase;
      readonly old: Judged | string;
      readonly turtle?: Judged | string;
      /** What the rules alone find in the statements, where the reader of a page refused or the forms differ. */
      readonly raw?: Judged | string;
    };

/** What a case is compared over. */
export interface Comparing {
  readonly ground: Ground;
  readonly ontologies: Ontologies;
  readonly base: BaseTurtle;
}

const asPage = (text: string): string => text.replaceAll('.ttl', '.md');

/** Each once, in order. */
export const sorted = (names: readonly string[]): readonly string[] =>
  [...new Set(names)].toSorted(inOrder);

function nameOf({ rule, place, field }: PlanFault): string {
  const ofField = field === undefined ? '' : ` [${field}]`;
  return asPage(`${rule} at ${place}${ofField}`);
}

const judgedOf = ({ faults, toReview }: Found): Judged => ({
  faults: sorted(faults.map(nameOf)),
  toReview: sorted(toReview.map(nameOf)),
  messages: sorted([...faults, ...toReview].map((one) => `${nameOf(one)}: ${asPage(one.message)}`)),
});

/** Judge a set as the cases are judged. */
async function check(
  laid: LaidCase,
  ontology: PlanningOntology,
  now: string,
  wanted: readonly string[],
): Promise<Judged | string> {
  const main = await readMain(laid, ontology);
  if (!main.ok) {
    return main.error;
  }
  const found = await checkPlans({ ...laid, main: main.value }, ontology, laid.places, now);
  return found.ok
    ? judgedOf({ ...found.value, faults: notOfPages(found.value.faults, wanted) })
    : found.error.message;
}

const isFoundSame = (one: Judged | string, other: Judged | string): boolean =>
  typeof one === 'string' || typeof other === 'string'
    ? one === other
    : isDeepStrictEqual([one.faults, one.toReview], [other.faults, other.toReview]);

/** Whether the program that reads a page refused the set, before any rule was run. */
const isOfReader = (judged: Judged | string): boolean =>
  typeof judged === 'string' ||
  judged.faults.some((name) => PLAN_FILE_ERROR_NAMES.some((one) => name.startsWith(`${one} at `)));

/** Judge the set by the rules alone. */
async function checkRaw(
  laid: LaidCase,
  { turtle }: InTurtle,
  ontology: PlanningOntology,
  now: string,
): Promise<Judged | string> {
  const found = await judgeRaw({ ...laid, plans: turtle, main: [] }, ontology, laid.places, now);
  return typeof found === 'string' ? found : judgedOf(found);
}

/** Judge a set that was laid, in its two forms. */
async function compareLaid(
  laid: LaidCase,
  ontology: PlanningOntology,
  changes: readonly Change[],
  wanted: readonly string[],
  { ground, base }: Comparing,
): Promise<Compared> {
  const { now } = ground.facts;
  const old = await check(laid, ontology, now, wanted);
  const today = await inTurtle(laid.plans, ontology, false, base);
  const then = await inTurtle(laid.main, ontology, true, base);
  const notConverted = [...today.notConverted, ...then.notConverted];
  if (notConverted.length > 0) {
    return { outcome: 'not converted', why: notConverted, old };
  }
  const unread = [...today.unread, ...then.unread];
  const turtle =
    unread.length > 0
      ? judgedOf({ faults: unread, toReview: [] })
      : await check({ ...laid, plans: today.plans, main: then.plans }, ontology, now, wanted);
  const isSame = isFoundSame(old, turtle);
  return {
    outcome: isSame ? 'same' : 'differs',
    isSaidSame: isDeepStrictEqual(old, turtle),
    lost: sorted([...today.lost, ...then.lost]),
    made: madeCase(changes, laid, base, { today, then }),
    old,
    ...(!isSame && { turtle }),
    ...((!isSame || isOfReader(old)) && { raw: await checkRaw(laid, today, ontology, now) }),
  };
}

/** Lay a case, and judge it in its two forms. */
export async function compareCase(
  changes: readonly Change[],
  wanted: readonly string[],
  comparing: Comparing,
): Promise<Compared> {
  const { ground, ontologies } = comparing;
  const laid = await layCase(ground, changes, (files) => ontologies.of(files));
  if (!laid.ok) {
    return { outcome: 'not run', why: laid.error };
  }
  const ontology = ontologies.of(laid.value.ontology);
  if (!ontology.ok) {
    return { outcome: 'not run', why: ontology.error.message };
  }
  const { plans, main } = laid.value;
  const names = wanted.map((name) => putIdsOfFiles(name, [...plans, ...main]));
  return compareLaid(laid.value, ontology.value, changes, names, comparing);
}
