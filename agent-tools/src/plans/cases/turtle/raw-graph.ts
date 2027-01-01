/**
 * The rules run over the statements of the Turtle themselves, with no page made of them and none of the
 * checks of the page's reader. So it shows what the ontology refuses by itself. Beside them stands what each
 * file says, as it is written, in a graph of its own. The marks of a text
 * are not made here, since they are made from a page: no finding about a version or an agreement
 * counts for anything.
 *
 * @packageDocumentation
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import type { PlanOrigin } from '@oaknational/graph-ingest/front-matter';

import type { PlanningOntology, RunSet } from '../../build-graph.js';
import { findFaults, type Found } from '../../check-plans.js';
import { entryFacts, type PlanWithEntries } from '../../entry-facts.js';
import type { PlaceFinder } from '../../find-places.js';
import { findOut } from '../../found-facts.js';
import type { PageTerms } from '../../page-terms.js';
import { planWordsOf } from '../../plan-words.js';
import { readTurtle } from '../../read-turtle.js';
import { deriveFrom } from '../../relations.js';
import { partFacts } from '../../run-facts.js';
import { wholePlan } from '../../turtle-gains.js';
import { givesPlace, PLACE } from '../../turtle-order.js';
import { plansIn } from '../../turtle-subjects.js';
import { AS_WRITTEN, PLAN } from '../../vocabulary.js';
import { wordsOf } from '../../words.js';

type Laid = Omit<RunSet, 'main' | 'plans'> & {
  readonly plans: readonly PlanWithEntries[];
  readonly main: readonly never[];
};

/** The plans of a run as statements, with what the file system says of each. */
interface ReadPlans {
  readonly quads: Quad[];
  /** Each statement of the files, as it is written. */
  readonly written: Quad[];
  readonly origins: Map<string, PlanOrigin>;
  readonly wholes: Set<string>;
  readonly plans: PlanWithEntries[];
}

/** What the program says of the file of a plan, and the heading that a page would have. */
function ofTheFile(address: string, plan: PlanWithEntries, own: readonly Quad[]): readonly Quad[] {
  const subject = namedNode(address);
  const { repository, path, pathInGraph = path } = plan;
  const title = own.find(({ predicate }) => predicate.value === `${PLAN}title`);
  return [
    quad(subject, namedNode(`${PLAN}readFrom`), literal(repository)),
    quad(subject, namedNode(`${PLAN}filePath`), literal(pathInGraph)),
    ...(title === undefined ? [] : [quad(subject, namedNode(`${PLAN}pageHeading`), title.object)]),
  ];
}

/**
 * The statements without the place of each part whose order a page says by its layout alone, since the
 * closed lists of the rules know no place there.
 */
function withoutPlaces(quads: readonly Quad[], { holding }: PageTerms): readonly Quad[] {
  const inOrder = new Set(
    quads
      .filter(({ predicate: { value } }) => holding.has(value) && !givesPlace(value))
      .map(({ object }) => object.value),
  );
  return quads.filter(
    ({ subject, predicate }) => predicate.value !== PLACE || !inOrder.has(subject.value),
  );
}

/** Add what one file says, or say why it is no Turtle. */
function readPlan(plan: PlanWithEntries, terms: PageTerms, read: ReadPlans): string | undefined {
  const { repository, path, text } = plan;
  const parsed = readTurtle([{ path, text }]);
  if (!parsed.ok) {
    return parsed.error.message;
  }
  const { quads: joined, setAside, gains } = wholePlan(parsed.value, terms);
  const own = withoutPlaces(joined, terms);
  for (const { subject, predicate, object } of parsed.value) {
    read.origins.set(subject.value, { repository, path });
    read.written.push(quad(subject, predicate, object, namedNode(AS_WRITTEN)));
  }
  read.quads.push(...own);
  for (const address of plansIn(own, terms)) {
    read.wholes.add(address);
    read.quads.push(...ofTheFile(address, plan, own));
  }
  read.plans.push({ ...plan, setAside, gains });
  return undefined;
}

/** Judge plans, each with the text of its Turtle, or say why there is nothing to judge. */
export async function judgeRaw(
  run: Laid,
  ontology: PlanningOntology,
  places: PlaceFinder,
  now: string,
): Promise<Found | string> {
  const { page: terms } = planWordsOf(ontology);
  const read: ReadPlans = {
    quads: [],
    written: [],
    origins: new Map(),
    wholes: new Set(),
    plans: [],
  };
  const [why] = run.plans.flatMap((plan) => readPlan(plan, terms, read) ?? []);
  if (why !== undefined) {
    return why;
  }
  const { quads, written, origins, wholes, plans } = read;
  const pages = { quads, origins, typed: [], pages: new Map(), leftOut: [] };
  const found = await findOut(pages, { ...run, plans }, ontology, places);
  const stated = [
    ...ontology.terms,
    ...found.facts,
    ...quads,
    ...partFacts(quads, ontology.classes),
    ...entryFacts(plans),
  ];
  const derived = deriveFrom(stated, [], ontology.relations);
  if (!derived.ok) {
    return derived.error.message;
  }
  const judged = await findFaults(
    {
      stated,
      derived: derived.value,
      quads: [...stated, ...derived.value.flatMap(({ quads: made }) => made)],
      origins: found.origins,
      wholes,
      words: wordsOf(ontology.context),
      onMain: [],
      asWritten: written,
    },
    ontology,
    now,
  );
  return judged.ok ? judged.value : judged.error.message;
}
