/**
 * The refusal of one id that main has in two repositories. Everything on main stands under its id in one
 * graph, so two plans with one id would be read there as one plan that says what both of them say.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import {
  loadFrontMatter,
  type FrontMatterGraph,
  type FrontMatterOptions,
  type PlanText,
} from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { ANOTHER_COMMIT } from './main-graph.js';
import type { OnMain } from './main-plans.js';
import { fileOf } from './places.js';
import { onOneLine } from './print.js';
import { PLAN_BASE } from './vocabulary.js';

/** What main held of a repository, and the plans that its checkout holds now. */
interface Held {
  readonly main: Pick<OnMain, 'graph' | 'isMainItself'>;
  readonly plans: readonly PlanText[];
}

/** The repositories whose main has an id, by the id's address, for each that more than one of them has. */
function heldTwice(all: readonly Held[]): ReadonlyMap<string, readonly Held[]> {
  const holders = new Map<string, readonly Held[]>();
  for (const held of all) {
    for (const address of held.main.graph.origins.keys()) {
      holders.set(address, [...(holders.get(address) ?? []), held]);
    }
  }
  return new Map(
    [...holders].filter(([address, by]) => address.startsWith(PLAN_BASE) && by.length > 1),
  );
}

/**
 * The ids that main itself, where it is checked out, no longer has. What it held is read one commit
 * before, so a plan that its last merge took out still stands there. Where today's plans cannot be read
 * it is not known what went, and nothing is said to have gone.
 */
async function goneFrom(
  { main, plans }: Held,
  asked: Iterable<string>,
  forms: FrontMatterOptions,
): Promise<ReadonlySet<string>> {
  if (!main.isMainItself) {
    return new Set();
  }
  const today = await loadFrontMatter(plans, { ...forms, asFarAsItGoes: true });
  return new Set(today.ok ? [...asked].filter((id) => !today.value.origins.has(id)) : []);
}

/** What main held without these ids, and without the nameless parts that only they have. A link to one of them stays. */
function withoutIds(graph: FrontMatterGraph, ids: ReadonlySet<string>): FrontMatterGraph {
  const out = new Set(ids);
  const isOut = ({ subject }: Quad): boolean => out.has(subject.value);
  // A set that grows while it is gone through gives what was added too, so a part of a part is found.
  for (const address of out) {
    graph.quads
      .filter(({ subject, object }) => subject.value === address && object.termType === 'BlankNode')
      .forEach(({ object }) => out.add(object.value));
  }
  const kept = <T>(entries: ReadonlyMap<string, T>): ReadonlyMap<string, T> =>
    new Map([...entries].filter(([address]) => !out.has(address)));
  return {
    ...graph,
    quads: graph.quads.filter((statement) => !isOut(statement)),
    origins: kept(graph.origins),
    pages: kept(graph.pages),
  };
}

const refuse = (twice: ReadonlyMap<string, readonly Held[]>): Result<never, CouldNotRunError> => {
  const each = [...twice].map(([address, by]) => {
    const files = by.flatMap(({ main }) => {
      const origin = main.graph.origins.get(address);
      return origin === undefined ? [] : [fileOf(origin)];
    });
    return `${address.slice(PLAN_BASE.length)} in ${files.join(' and ')}`;
  });
  return err({
    name: 'one-id-twice-on-main',
    message: onOneLine(
      `Main has one id in more than one repository, so what it held of the two would be read as one plan: ${each.join('; ')}. Give one of them an id of its own there, or take it out. ${ANOTHER_COMMIT}`,
    ),
  });
};

/**
 * What main held of each repository, in their order, with each id in one of them. Refused where a plan or
 * a part of one has the id of another. A plan that went from one repository to another is one plan: where
 * the first stands on main itself and no longer has it, its copy is left out, and that of the other is read.
 */
export async function eachIdOnce(
  all: readonly Held[],
  forms: FrontMatterOptions,
): Promise<Result<readonly FrontMatterGraph[], CouldNotRunError>> {
  const twice = heldTwice(all);
  if (twice.size === 0) {
    return ok(all.map(({ main }) => main.graph));
  }
  const gone = new Map<Held, ReadonlySet<string>>();
  for (const held of all) {
    gone.set(held, await goneFrom(held, twice.keys(), forms));
  }
  const left = new Map(
    [...twice].map(([id, by]) => [id, by.filter((held) => gone.get(held)?.has(id) !== true)]),
  );
  const refused = new Map([...twice].filter(([id]) => left.get(id)?.length !== 1));
  return refused.size > 0
    ? refuse(refused)
    : ok(all.map((held) => withoutIds(held.main.graph, gone.get(held) ?? new Set())));
}
