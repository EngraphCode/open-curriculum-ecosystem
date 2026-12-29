/**
 * What the program finds out about a run by itself, and what no page says, as statements for the graph.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterGraph, PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import type { PlanningOntology, RunSet } from './build-graph.js';
import { entryOrigins } from './entry-facts.js';
import type { PlaceFinder } from './find-places.js';
import { gainFacts, gainOrigins } from './gain-facts.js';
import { listFacts } from './list-facts.js';
import { markFacts, marksOf } from './marks.js';
import { placeFacts } from './place-facts.js';
import { runFacts } from './run-facts.js';
import { saidFacts } from './said-facts.js';
import { wordsOf } from './words.js';

/** What is found out, and the file of everything that a fault can be told of. */
interface Found {
  readonly facts: readonly Quad[];
  readonly origins: ReadonlyMap<string, PlanOrigin>;
}

/**
 * Find out what is said of the run, of its lists, and of the plans: the places that they name, what is
 * said in them, who gains by them, and their marks. The entries of a plan are in none of it, since the
 * prose that they are joined into has all of this already.
 */
export async function findOut(
  { quads, origins, typed, pages }: FrontMatterGraph,
  { plans, repositories, registers = [], lists }: RunSet,
  { context, markTerms }: PlanningOntology,
  places: PlaceFinder,
): Promise<Found> {
  const gains = gainFacts(
    quads,
    plans.flatMap(({ gains: inFile = [] }) => inFile),
  );
  const reading = { places, typed, origins, words: wordsOf(context) };
  return {
    facts: [
      ...runFacts({ repositories, registers }, places),
      ...listFacts(lists.today),
      ...(await placeFacts(quads, reading)),
      ...saidFacts(quads, origins),
      ...gains,
      ...markFacts(marksOf({ quads, pages }, markTerms)),
    ],
    origins: new Map([...entryOrigins(plans), ...origins, ...gainOrigins(gains, origins)]),
  };
}
