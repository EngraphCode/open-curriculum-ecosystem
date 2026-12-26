/**
 * What main held, as statements in a graph of their own. A plan has the same name there as today,
 * by its id, so a rule compares the two where it asks for that graph, and sees nothing of it elsewhere.
 *
 * @packageDocumentation
 */

import { blankNode, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterGraph } from '@oaknational/graph-ingest/front-matter';
import { derive, type GraphError } from '@oaknational/graph-validate';
import { ok, type Result } from '@oaknational/result';

import type { PlanningGraph, PlanningOntology } from './build-graph.js';
import { markFacts, marksOf } from './marks.js';
import { heldFacts, partFacts, type HeldFacts } from './run-facts.js';
import { ON_MAIN, PLAN } from './vocabulary.js';

/** A node with no name is another than that of today, also where the loader calls both the same. */
const apart = <T extends Quad['subject'] | Quad['object']>(
  term: T,
): T | ReturnType<typeof blankNode> =>
  term.termType === 'BlankNode' ? blankNode(`main-${term.value}`) : term;

const onMain = ({ subject, predicate, object }: Quad): Quad =>
  quad(apart(subject), predicate, apart(object), namedNode(ON_MAIN));

/** What is said of the plans of one repository, as it is said of today's, but for what lies in their places. */
function saidOf(
  graph: FrontMatterGraph,
  { classes, markTerms, terms }: PlanningOntology,
): HeldFacts {
  const { facts, withoutTerm } = heldFacts(markFacts(marksOf(graph, markTerms)), terms);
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
  ontology: PlanningOntology,
): Result<HeldFacts, GraphError> {
  const each = main.map((graph) => saidOf(graph, ontology));
  const facts = each.flatMap((said) => said.facts);
  const withoutTerm = each.flatMap((said) => said.withoutTerm);
  if (facts.length > 0 && !ontology.terms.some(({ subject }) => subject.value === ON_MAIN)) {
    return ok({ facts: [], withoutTerm: [ON_MAIN.replace(PLAN, ''), ...withoutTerm] });
  }
  const derived = derive([...ontology.terms, ...facts], ontology.relations);
  return derived.ok
    ? ok({ facts: [...facts, ...derived.value].map(onMain), withoutTerm })
    : derived;
}

/** All that a query may ask for: what stands today, and what main held in a graph of its own. */
export const dataOf = ({
  quads,
  onMain,
}: Pick<PlanningGraph, 'quads' | 'onMain'>): readonly Quad[] => [...quads, ...onMain];
