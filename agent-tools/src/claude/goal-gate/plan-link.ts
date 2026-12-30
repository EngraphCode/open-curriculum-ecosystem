/**
 * Whether a work plan belongs to a delivery plan, by the statements of both files.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { Quad } from '@oaknational/graph-core/term';
import { parseTurtle } from '@oaknational/graph-ingest/turtle';
import { err, ok, type Result } from '@oaknational/result';

import { PLAN, RDF_TYPE } from '../../plans/vocabulary.js';

/** The two files, as text; `undefined` for one that cannot be read. */
export interface PlanTexts {
  readonly delivery: string | undefined;
  readonly work: string | undefined;
}

/** A plan file read: the address of its plan, and the addresses of the plans that it names. */
interface ReadPlan {
  readonly id: string;
  readonly names: ReadonlySet<string>;
}

/** Where the work plan of a name stands, beside the folder of the delivery plan. */
export function workPlanPath(deliveryPlan: string, name: string): string {
  return posix.join(posix.dirname(posix.dirname(deliveryPlan)), 'work-plans', name);
}

/** Read a plan of one level, or say in plain words why the file is none. */
function readPlan(
  text: string | undefined,
  level: 'DeliveryPlan' | 'WorkPlan',
): Result<ReadPlan, string> {
  if (text === undefined) {
    return err('there is no such file');
  }
  const parsed = parseTurtle(text);
  if (!parsed.ok) {
    return err('it is not Turtle that can be read');
  }
  const quads: readonly Quad[] = [...parsed.value.dataset];
  const plan = quads.find(
    ({ predicate, object }) => predicate.value === RDF_TYPE && object.value === `${PLAN}${level}`,
  );
  if (plan === undefined) {
    return err(`it holds no p:${level}`);
  }
  const names = quads
    .filter(({ predicate }) => predicate.value === `${PLAN}toPlan`)
    .map(({ object }) => object.value);
  return ok({ id: plan.subject.value, names: new Set(names) });
}

/** Whether a text is a delivery plan, or in plain words why not. */
export function checkDeliveryPlan(text: string | undefined): Result<undefined, string> {
  const plan = readPlan(text, 'DeliveryPlan');
  return plan.ok ? ok(undefined) : plan;
}

/** Whether a work plan and the delivery plan in hand name each other, or in plain words what is missing. */
export function checkWorkPlan({ delivery, work }: PlanTexts): Result<undefined, string> {
  const deliveryPlan = readPlan(delivery, 'DeliveryPlan');
  if (!deliveryPlan.ok) {
    return err(`the delivery plan in hand cannot be used: ${deliveryPlan.error}`);
  }
  const workPlan = readPlan(work, 'WorkPlan');
  if (!workPlan.ok) {
    return err(`the work plan that it names cannot be used: ${workPlan.error}`);
  }
  if (!workPlan.value.names.has(deliveryPlan.value.id)) {
    return err('the work plan that it names does not serve the delivery plan in hand');
  }
  return deliveryPlan.value.names.has(workPlan.value.id)
    ? ok(undefined)
    : err('the delivery plan in hand does not name that work plan');
}
