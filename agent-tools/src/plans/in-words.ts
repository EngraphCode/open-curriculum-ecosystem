/**
 * What a person is told in the place of an address.
 *
 * @packageDocumentation
 */

import { ruleName, type PlanningGraph } from './build-graph.js';
import { fileOf, labelOf } from './places.js';
import { PLAN, PLAN_BASE, RULE_BASE } from './vocabulary.js';

/** An address in a text, without the full stop or the bracket that ends the words round it. */
const ADDRESS = /https?:\/\/[^\s`"<>()]*[^\s`"<>().,;:]/gu;

type Known = Pick<PlanningGraph, 'origins' | 'quads' | 'wholes' | 'words'>;

const titleOf = (plan: string, { quads }: Known): string | undefined =>
  quads.find(
    ({ subject, predicate }) => subject.value === plan && predicate.value === `${PLAN}title`,
  )?.object.value;

/** A plan by its title and its file, and a part of one by the plan that holds it and its own `id`. */
function planInWords(address: string, graph: Known): string | undefined {
  const origin = graph.origins.get(address);
  if (origin === undefined) {
    return undefined;
  }
  const whole = [...graph.wholes].find((one) => {
    const own = graph.origins.get(one);
    return own !== undefined && fileOf(own) === fileOf(origin);
  });
  const title = whole === undefined ? undefined : titleOf(whole, graph);
  const named = title === undefined ? fileOf(origin) : `${title} (${fileOf(origin)})`;
  return graph.wholes.has(address) ? named : `${named} at ${address.slice(PLAN_BASE.length)}`;
}

/**
 * What an address stands for: a plan or a part of one, a rule, a word that a plan writes, or a thing with a
 * label. Any other is not known here, and may be what somebody wrote in a plan.
 */
export function addressInWords(address: string, graph: Known): string | undefined {
  return (
    planInWords(address, graph) ??
    (address.startsWith(RULE_BASE) ? ruleName(address) : undefined) ??
    graph.words.get(address) ??
    labelOf(address, graph)
  );
}

/** A text with each address that is known in it put in words. */
export function inWords(text: string, graph: Known): string {
  return text.replaceAll(ADDRESS, (address) => addressInWords(address, graph) ?? address);
}
