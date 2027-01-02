/**
 * Files that may not have today's form, or that have a fault, loaded as far as they go. Each that cannot
 * be read even so is left out of what is loaded, and told.
 *
 * @packageDocumentation
 */

import type {
  FileFault,
  FrontMatterError,
  FrontMatterGraph,
  FrontMatterOptions,
  PlanText,
} from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import { loadPlans } from './load-plans.js';
import { fileOf } from './places.js';

/** What the files that can be read say, and why each of the others cannot be. */
interface LoadedAsFar {
  readonly graph: FrontMatterGraph;
  readonly faults: readonly FileFault[];
}

/** Load files as far as they go, and then without each that cannot be read, until all that are left can be. */
export async function loadAsFar(
  files: readonly PlanText[],
  forms: FrontMatterOptions,
): Promise<Result<LoadedAsFar, FrontMatterError>> {
  const loaded = await loadPlans(files, { ...forms, asFarAsItGoes: true });
  if (loaded.ok) {
    return ok({ graph: loaded.value, faults: [] });
  }
  const faults: FileFault[] = [];
  for (const error of loaded.error) {
    if (!('path' in error)) {
      return err(error);
    }
    faults.push(error);
  }
  const out = new Set(faults.map(fileOf));
  const rest = await loadAsFar(
    files.filter((file) => !out.has(fileOf(file))),
    forms,
  );
  return rest.ok ? ok({ ...rest.value, faults: [...faults, ...rest.value.faults] }) : rest;
}
