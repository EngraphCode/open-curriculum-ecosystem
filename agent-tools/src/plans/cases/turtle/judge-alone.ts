/**
 * A set judged by the rules alone, over the statements of its plans in Turtle, for a rule on what a file of
 * Turtle says. The reader of pages refuses the same fault before any rule is run, so by way of a page nobody
 * would see whether the rule finds it.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { Found } from '../../check-plans.js';
import type { PlanWithEntries } from '../../entry-facts.js';
import { fileOf } from '../../places.js';
import type { Change } from '../case-form.js';
import { layCase, type Ground } from '../lay-case.js';
import type { Ontologies } from '../ontologies.js';
import { pageToTurtle } from './page-to-turtle.js';
import { judgeRaw } from './raw-graph.js';
import { convertingBy } from './read-back.js';

/**
 * Lay a set, and give what this one rule finds in it, or say why it cannot be judged. The marks of a text are
 * made from a page, so what the other rules find here says nothing of the set.
 */
export async function judgeAlone(
  rule: string,
  changes: readonly Change[],
  ground: Ground,
  ontologies: Ontologies,
): Promise<Result<Found, string>> {
  const laid = await layCase(ground, changes, (files) => ontologies.of(files));
  if (!laid.ok) {
    return laid;
  }
  const ontology = ontologies.of(laid.value.ontology);
  if (!ontology.ok) {
    return err(ontology.error.message);
  }
  const converting = convertingBy(ontology.value);
  const plans: PlanWithEntries[] = [];
  for (const plan of laid.value.plans) {
    const made = pageToTurtle(plan.text, converting);
    if (!made.ok) {
      return err(`${fileOf(plan)}: ${made.error}`);
    }
    plans.push({ ...plan, text: made.value.text });
  }
  const found = await judgeRaw(
    { ...laid.value, plans, main: [] },
    ontology.value,
    laid.value.places,
    ground.facts.now,
  );
  return typeof found === 'string'
    ? err(found)
    : ok({
        faults: found.faults.filter((one) => one.rule === rule),
        toReview: found.toReview.filter((one) => one.rule === rule),
      });
}
