/**
 * The refusal of one id that main has in two repositories. Everything on main stands under its id in one
 * graph, so two plans with one id would be read there as one plan that says what both of them say.
 *
 * @packageDocumentation
 */

import {
  loadFrontMatter,
  type FrontMatterOptions,
  type PlanText,
} from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import type { GraphThen } from './entry-facts.js';
import type { OnMain } from './on-main.js';
import { fileOf } from './places.js';
import { onOneLine } from './print.js';
import type { UnreadIn } from './unread.js';
import { PLAN_BASE } from './vocabulary.js';
import { addressesOf, withoutIds } from './without-files.js';

/** What main held of a repository, and the plans that its checkout holds now. */
interface Held {
  readonly main: Pick<OnMain, 'graph' | 'isMainItself'>;
  readonly plans: readonly PlanText[];
  /** Its files that are there and cannot be read as a plan. */
  readonly unread: readonly Pick<UnreadIn, 'idBefore'>[];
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
 * it is not known what went, and nothing is said to have gone. Nor is a plan whose file is there and
 * cannot be read.
 */
async function goneFrom(
  { main, plans, unread }: Held,
  asked: Iterable<string>,
  forms: FrontMatterOptions,
): Promise<ReadonlySet<string>> {
  if (!main.isMainItself) {
    return new Set();
  }
  const today = await loadFrontMatter(plans, { ...forms, asFarAsItGoes: true });
  const unknown = addressesOf(
    main.graph,
    new Set(unread.flatMap(({ idBefore }) => idBefore ?? [])),
  );
  return new Set(
    today.ok ? [...asked].filter((id) => !today.value.origins.has(id) && !unknown.has(id)) : [],
  );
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
      `Main, at the commits that the plans are compared with, has one id in more than one repository, so what it held of the two would be read as one plan: ${each.join('; ')}. On main, give one of them an id of its own, or take it out. If that has been done since, merge it into what is checked out or, on main itself, wait for the next merge.`,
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
): Promise<Result<readonly GraphThen[], CouldNotRunError>> {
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
