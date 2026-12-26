/**
 * Plan files to one graph, or to every fault in them.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { loadPlan, type LoadedPlan, type ReadPlan } from './load-plan.js';
import { idsOf, readPlanIds } from './plan-ids.js';
import { readContext } from './read-context.js';
import { readFrontMatter } from './read-front-matter.js';
import { badRepositories } from './repositories.js';
import type {
  FrontMatterError,
  FrontMatterGraph,
  FrontMatterOptions,
  PlanFault,
  PlanOrigin,
  PlanText,
} from './types.js';

/**
 * Turn the text of plan files into one graph.
 *
 * On any fault it returns the faults of every file, and no graph. A link is
 * looked up only when the ids of every file could be read, since a link to a
 * file that could not be read is not known to be broken. Nor is it looked up
 * where the caller says that the files may link to others.
 *
 * @param files - every file of the set, since a link may point to any of them
 * @param options - the context, the base address and the headings a page may have
 */
export async function loadFrontMatter(
  files: readonly PlanText[],
  options: FrontMatterOptions,
): Promise<Result<FrontMatterGraph, readonly FrontMatterError[]>> {
  const context = await readContext(options);
  if (!context.ok) {
    return context;
  }
  const unnameable = badRepositories(files);
  if (unnameable.length > 0) {
    return err(unnameable);
  }
  const read = files.map((file) => readPlan(file, options.headings));
  const plans = valuesOf(read);
  const addresses = plans.flatMap(({ ids }) => idsOf(ids).map((id) => `${options.base}${id}`));
  const isWhole = plans.length === files.length && options.mayLinkElsewhere !== true;
  const known = isWhole ? new Set(addresses) : undefined;
  const loaded: Result<LoadedPlan, readonly FrontMatterError[]>[] = [];
  for (const plan of read) {
    loaded.push(
      plan.ok
        ? inFile(plan.value.origin, await loadPlan(plan.value, plans, context.value, known))
        : plan,
    );
  }
  const faults = loaded.flatMap((plan) => (plan.ok ? [] : plan.error));
  return faults.length > 0 ? err(faults) : ok(joinPlans(valuesOf(loaded)));
}

function readPlan(
  { repository, path, text, idBefore, isRecord = false }: PlanText,
  headings: readonly string[],
): Result<ReadPlan, readonly FrontMatterError[]> {
  const origin = { repository, path };
  const parts = readFrontMatter(text, isRecord ? undefined : headings);
  if (!parts.ok) {
    return inFile(origin, parts);
  }
  const ids = readPlanIds(parts.value.frontMatter);
  return ids.ok
    ? ok({ ...parts.value, origin, ids: ids.value, idBefore, isRecord })
    : inFile(origin, ids);
}

/** Name the file beside each of its faults. */
function inFile<T>(
  origin: PlanOrigin,
  result: Result<T, readonly PlanFault[]>,
): Result<T, readonly FrontMatterError[]> {
  return result.ok ? result : err(result.error.map((fault) => ({ ...fault, ...origin })));
}

function valuesOf<T, E>(results: readonly Result<T, E>[]): readonly T[] {
  return results.flatMap((result) => (result.ok ? [result.value] : []));
}

/** One graph of all the plans, and the file of every subject in it. */
function joinPlans(plans: readonly LoadedPlan[]): FrontMatterGraph {
  const origins = new Map<string, PlanOrigin>();
  for (const { origin, subjects } of plans) {
    for (const subject of subjects) {
      origins.set(subject, origin);
    }
  }
  const pages = new Map(plans.map(({ address, forms }) => [address, forms]));
  return {
    quads: plans.flatMap(({ quads }) => quads),
    origins,
    pages,
    typed: plans.map(({ origin, values }) => ({ ...origin, values })),
  };
}
