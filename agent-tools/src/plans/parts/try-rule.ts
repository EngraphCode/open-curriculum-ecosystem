/**
 * One rule over one graph, whole and without each of its parts, in one check.
 *
 * @remarks Each form of the rule has an address of its own, so that the graph is opened once for all
 * of them, since filling the engine is the slow part.
 *
 * @packageDocumentation
 */

import { blankNode, literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import { check } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import type { PlanningGraph } from '../build-graph.js';
import { inWords } from '../in-words.js';
import { dataOf } from '../main-facts.js';
import { placesOf } from '../places.js';
import { XSD_DATE_TIME } from '../vocabulary.js';
import type { RuleText } from './part.js';

/** For each place that a rule refuses, what it says there. */
export type Refused = ReadonlyMap<string, string>;

const addressOf = (address: string, form: number): string => `${address}--form-${String(form)}`;

/** The rule with another address, and with other labels for all that stands in it. */
function renamed({ shapes, ruleQueries }: RuleText, form: number): RuleText {
  const held = new Set(shapes.map(({ subject }) => subject.value));
  const rename = <TTerm extends Quad['object']>(term: TTerm) => {
    if (term.termType === 'BlankNode') {
      return blankNode(addressOf(term.value, form));
    }
    return term.termType === 'NamedNode' && held.has(term.value)
      ? namedNode(addressOf(term.value, form))
      : term;
  };
  return {
    shapes: shapes.map(({ subject, predicate, object }) =>
      quad(rename(subject), predicate, rename(object)),
    ),
    ruleQueries: ruleQueries.map(({ rule, text }) => ({ rule: addressOf(rule, form), text })),
  };
}

/** Run every form of a rule over one graph, and give what each refuses, in their order. */
export async function refusedByEach(
  address: string,
  forms: readonly RuleText[],
  graph: PlanningGraph,
  now: string,
): Promise<Result<readonly Refused[], string>> {
  const all = forms.map((rule, form) => renamed(rule, form));
  const found = await check({
    data: dataOf(graph),
    shapes: all.flatMap(({ shapes }) => shapes),
    ruleQueries: all.flatMap(({ ruleQueries }) => ruleQueries),
    values: { now: literal(now, namedNode(XSD_DATE_TIME)) },
  });
  if (!found.ok) {
    return err(found.error.message);
  }
  return ok(
    forms.map((_, form) => {
      const own = addressOf(address, form);
      const findings = found.value.filter(({ rule }) => rule === own);
      return new Map(
        findings.flatMap(({ subject, message }) =>
          placesOf(subject, graph).map(({ place }) => [place, inWords(message, graph)] as const),
        ),
      );
    }),
  );
}
