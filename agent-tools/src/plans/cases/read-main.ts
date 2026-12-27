/**
 * What main held in a case, read as the command reads the plans of main: as far as today's form goes.
 *
 * @packageDocumentation
 */

import { loadFrontMatter, type FrontMatterGraph } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { PlanningOntology } from '../build-graph.js';
import { formsOf } from '../forms.js';
import type { LaidCase } from './lay-case.js';

/** Read the plans of main of a case, or say why one of them cannot be read. */
export async function readMain(
  { main }: Pick<LaidCase, 'main'>,
  ontology: PlanningOntology,
): Promise<Result<readonly FrontMatterGraph[], string>> {
  if (main.length === 0) {
    return ok([]);
  }
  const read = await loadFrontMatter(main, { ...formsOf(ontology), asFarAsItGoes: true });
  return read.ok
    ? ok([read.value])
    : err(`on main, ${read.error.map(({ message }) => message).join(' ')}`);
}
