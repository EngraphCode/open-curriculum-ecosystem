/**
 * What main held, as statements in a graph of their own. A plan has the same name there as today,
 * by its id, so a rule compares the two where it asks for that graph, and sees nothing of it elsewhere.
 *
 * @packageDocumentation
 */

import { blankNode, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterGraph } from '@oaknational/graph-ingest/front-matter';
import { derive, type GraphError, type ReadyRelation } from '@oaknational/graph-validate';
import { ok, type Result } from '@oaknational/result';

import { agreedTimeFacts } from './agreed-times.js';
import { leftOutFacts } from './left-out.js';
import { markFacts, marksOf, type MarkTerms } from './marks.js';
import { heldFacts, partFacts, type HeldFacts } from './run-facts.js';
import { ON_MAIN, PLAN } from './vocabulary.js';

/** What of the ontology says how the facts of a plan are made. */
interface FactTerms {
  readonly terms: readonly Quad[];
  readonly classes: ReadonlyMap<string, string>;
  readonly markTerms: MarkTerms;
  readonly relations: readonly ReadyRelation[];
}

/** A node with no name is another than that of today, also where the loader calls both the same. */
const apart = <T extends Quad['subject'] | Quad['object']>(
  term: T,
): T | ReturnType<typeof blankNode> =>
  term.termType === 'BlankNode' ? blankNode(`main-${term.value}`) : term;

const onMain = ({ subject, predicate, object }: Quad): Quad =>
  quad(apart(subject), predicate, apart(object), namedNode(ON_MAIN));

/**
 * What is said of the plans of one repository, as it is said of today's, but for what lies in their
 * places; and what was left out of each, which is nothing in a plan of today, and when it was agreed,
 * as that was typed.
 */
function saidOf(graph: FrontMatterGraph, { classes, markTerms, terms }: FactTerms): HeldFacts {
  const { facts, withoutTerm } = heldFacts(
    [...markFacts(marksOf(graph, markTerms)), ...leftOutFacts(graph), ...agreedTimeFacts(graph)],
    terms,
  );
  return { facts: [...graph.quads, ...partFacts(graph.quads, classes), ...facts], withoutTerm };
}

/**
 * Say what main held of every repository, in the graph that the vocabulary declares for it.
 *
 * The relations are derived from it alone, so that a rule finds them on both sides. Where the
 * vocabulary has no such graph no rule can ask for it, so nothing is put there, and its name is
 * among the terms that are waited for.
 */
export function mainFacts(
  main: readonly FrontMatterGraph[],
  ontology: FactTerms,
): Result<HeldFacts, GraphError> {
  const each = main.map((graph) => saidOf(graph, ontology));
  const facts = each.flatMap((said) => said.facts);
  const withoutTerm = each.flatMap((said) => said.withoutTerm);
  if (facts.length > 0 && !ontology.terms.some(({ subject }) => subject.value === ON_MAIN)) {
    return ok({ facts: [], withoutTerm: [ON_MAIN.replace(PLAN, ''), ...withoutTerm] });
  }
  const derived = derive([...ontology.terms, ...facts], ontology.relations);
  return derived.ok
    ? ok({
        facts: [...facts, ...derived.value.flatMap(({ quads }) => quads)].map(onMain),
        withoutTerm,
      })
    : derived;
}

/** All that a query may ask for: what stands today, and what main held in a graph of its own. */
export const dataOf = ({
  quads,
  onMain,
}: {
  readonly quads: readonly Quad[];
  readonly onMain: readonly Quad[];
}): readonly Quad[] => [...quads, ...onMain];
