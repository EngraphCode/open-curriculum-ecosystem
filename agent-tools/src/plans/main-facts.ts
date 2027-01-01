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
import { err, ok, type Result } from '@oaknational/result';

import { gainFacts, HAS_GAIN } from './gain-facts.js';
import { leftOutFacts } from './left-out.js';
import { listFacts, type RepositoryList } from './list-facts.js';
import type { MarkTerms } from './mark-terms.js';
import { markFacts, marksOf } from './marks.js';
import { noTerm, partFacts, withTerms, type NoTermError } from './run-facts.js';
import { ON_MAIN } from './vocabulary.js';

/** A relation that could not be derived. The fault is in the ontology, or in the engine, and in no plan. */
export interface RelationError extends Omit<GraphError, 'name'> {
  readonly name: 'bad-relation';
}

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
 * places; and what was left out of each, which is nothing in a plan of today.
 */
function saidOf(
  graph: FrontMatterGraph,
  { classes, markTerms, terms }: FactTerms,
): Result<readonly Quad[], NoTermError> {
  // No page says which gains a plan has, so what its file said of it is in no mark.
  const inFiles = graph.quads.filter(({ predicate }) => predicate.value === HAS_GAIN);
  const quads = graph.quads.filter(({ predicate }) => predicate.value !== HAS_GAIN);
  const facts = withTerms(
    [
      ...markFacts(marksOf({ quads, pages: graph.pages }, markTerms)),
      ...leftOutFacts(graph),
      ...gainFacts(quads, inFiles),
    ],
    terms,
  );
  return facts.ok ? ok([...quads, ...partFacts(quads, classes), ...facts.value]) : facts;
}

/** What the files of main say: the plans of each repository, and the goals of all. */
interface SaidOnMain {
  readonly plans: readonly FrontMatterGraph[];
  readonly goals: readonly Quad[];
}

/**
 * Say what main held of every repository, its plans, its goals and its list, in the graph that the vocabulary declares for it.
 *
 * The relations are derived from it alone, so that a rule finds them on both sides. Where the
 * vocabulary has no such graph, or no term for what is said there, the run is refused.
 */
export function mainFacts(
  main: SaidOnMain,
  lists: readonly RepositoryList[],
  ontology: FactTerms,
): Result<readonly Quad[], RelationError | NoTermError> {
  const said = withTerms(listFacts(lists), ontology.terms);
  if (!said.ok) {
    return said;
  }
  const facts: Quad[] = [...said.value, ...main.goals];
  for (const graph of main.plans) {
    const ofPlans = saidOf(graph, ontology);
    if (!ofPlans.ok) {
      return ofPlans;
    }
    facts.push(...ofPlans.value);
  }
  if (facts.length > 0 && !ontology.terms.some(({ subject }) => subject.value === ON_MAIN)) {
    return err(noTerm([ON_MAIN]));
  }
  const derived = derive([...ontology.terms, ...facts], ontology.relations);
  return derived.ok
    ? ok([...facts, ...derived.value.flatMap(({ quads }) => quads)].map(onMain))
    : err({ ...derived.error, name: 'bad-relation' });
}

/** All that a query may ask for: what stands today, and what main held and what the files say, each in a graph of its own. */
export const dataOf = ({
  quads,
  onMain,
  asWritten = [],
}: {
  readonly quads: readonly Quad[];
  readonly onMain: readonly Quad[];
  readonly asWritten?: readonly Quad[];
}): readonly Quad[] => [...quads, ...onMain, ...asWritten];
