/**
 * The folder of its repository in which the plans of a case lie, where a case says one.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { PlanText } from '@oaknational/graph-ingest/front-matter';

import { planIn } from '../read-roots.js';

/** The path by which the rules know a plan of a case, which is typed as a page: that of its Turtle. */
const asTurtle = (file: string): string => file.replace(/\.md$/u, '.ttl');

/** Each plan with its path from the top of its repository, made as the command makes it from a checkout. One may lie elsewhere, by a path that goes up. */
export const inFolders = (
  plans: readonly PlanText[],
  folders: ReadonlyMap<string, string>,
): readonly PlanText[] =>
  plans.map((plan) => {
    const { repository, path, text } = plan;
    const plansFolder = folders.get(repository);
    if (plansFolder === undefined) {
      return { ...plan, pathInGraph: asTurtle(path) };
    }
    const file = { path: posix.normalize(`${plansFolder}${path}`), text };
    const { pathInGraph, ...found } = planIn(repository, { top: '', plansFolder }, file);
    return { ...plan, ...found, ...(pathInGraph && { pathInGraph: asTurtle(pathInGraph) }) };
  });
