/**
 * What the program finds out about a run by itself, and what no page says, as statements for the graph.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { FrontMatterGraph, PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import { besideIn, entryOrigins } from './entry-facts.js';
import type { PlaceFinder } from './find-places.js';
import { gainFacts, gainOrigins } from './gain-facts.js';
import { listFacts, type RepositoryLists } from './list-facts.js';
import { markFacts } from './mark-facts.js';
import type { MarkTerms } from './mark-terms.js';
import { marksOf } from './marks.js';
import { foldersOfPlans, placeFacts } from './place-facts.js';
import type { PlanSet } from './read-roots.js';
import { runFacts } from './run-facts.js';
import { saidFacts } from './said-facts.js';
import { PLAN } from './vocabulary.js';
import { wordsOf } from './words.js';

/** What is found out, and the file of everything that a fault can be told of. */
interface Found {
  readonly facts: readonly Quad[];
  readonly origins: ReadonlyMap<string, PlanOrigin>;
}

/**
 * Find out what is said of the run, of its lists, and of the plans: the places that they name, what is
 * said in them, who gains by them, and their marks. The entries of a plan are in its marks
 * alone, since the prose that they are joined into has all the rest of this already.
 */
export async function findOut(
  { quads, origins, typed, pages }: FrontMatterGraph,
  {
    plans,
    repositories,
    registers = [],
    lists,
    main,
  }: PlanSet & { readonly lists: RepositoryLists },
  { context, markTerms }: { readonly context: string; readonly markTerms: MarkTerms },
  places: PlaceFinder,
): Promise<Found> {
  const gains = gainFacts(
    quads,
    plans.flatMap(({ gains: inFile = [] }) => inFile),
  );
  const ranOnMain = main
    .flatMap((held) => held.quads)
    .filter(({ predicate }) => predicate.value === `${PLAN}runs`)
    .map(({ object }) => object.value);
  const reading = { places, typed, origins, words: wordsOf(context), ranOnMain };
  return {
    facts: [
      ...runFacts({ repositories, registers, folders: foldersOfPlans(plans) }, places),
      ...listFacts(lists.today),
      ...(await placeFacts(quads, reading)),
      ...saidFacts(quads, origins),
      ...gains,
      ...markFacts(marksOf({ quads, pages }, markTerms, besideIn(plans, origins))),
    ],
    origins: new Map([...entryOrigins(plans), ...origins, ...gainOrigins(gains, origins)]),
  };
}
