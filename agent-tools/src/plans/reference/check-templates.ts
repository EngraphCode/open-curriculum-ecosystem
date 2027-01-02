/**
 * The templates against every rule of the ontology, as the plans of the repository that they make up.
 *
 * It is the check that the `plans` command makes, but for what that compares with a main branch, which
 * a made-up project has not.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, map, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../../coordination/git.js';
import type { PlanningOntology } from '../build-graph.js';
import { checkPlans, type PlanCheck } from '../check-plans.js';
import type { CouldNotRunError } from '../command-result.js';
import type { PlanWithEntries } from '../entry-facts.js';
import type { PlanFileSystem } from '../file-system.js';
import { placesIn, type ListedCheckout } from '../find-places.js';
import { isMarkdown } from '../find-plans.js';
import { planWordsOf } from '../plan-words.js';
import { planIn } from '../read-roots.js';
import { readTree } from '../read-tree.js';
import { readTurtle } from '../read-turtle.js';
import { isTurtle, pageAsRead } from '../turtle-page.js';
import {
  planPath,
  PLANS_FOLDER,
  PROJECT,
  PROJECT_FOLDER,
  type Template,
} from './template-files.js';
import { withoutComments } from './turtle-blocks.js';

/** With what the templates are checked. */
export interface Checking {
  readonly cwd: string;
  readonly fileSystem: PlanFileSystem;
  /** The time, for the rules that ask for it, in milliseconds since 1970. */
  readonly now: number;
}

/** The made-up project is in no git, so it holds nothing at any commit, and the disk lists its files. */
const NO_GIT: GitRunner = () => err(new Error('The made-up project is in no git.'));

/** The made-up project, with each file of it that could hold a plan. No template is one, by its ending. */
async function projectIn(
  cwd: string,
  fileSystem: PlanFileSystem,
): Promise<Result<ListedCheckout, CouldNotRunError>> {
  const top = path.join(cwd, PROJECT_FOLDER);
  const read = await readTree(fileSystem, top, (name) => isMarkdown(name) || isTurtle(name));
  return map(read, (files) => ({ top, files: files.map((file) => file.path) }));
}

/** A line for each thing that is found, whether it is certain or not. */
const linesOf = ({ faults, toReview, notCertain = [] }: PlanCheck): readonly string[] =>
  [...faults, ...toReview, ...notCertain].map(
    ({ place, rule, message }) => `${place}: ${rule}: ${message}`,
  );

/**
 * Say of each template what is wrong with it as a plan, or to be looked at, a line for each. The
 * plan is judged without the comments, as a new one is made from it: they are the template's alone.
 */
export async function faultsOf(
  templates: readonly Template[],
  ontology: PlanningOntology,
  { cwd, fileSystem, now }: Checking,
): Promise<Result<readonly string[], CouldNotRunError>> {
  const words = planWordsOf(ontology);
  const checkout = { top: PROJECT_FOLDER, plansFolder: PLANS_FOLDER };
  const plans: PlanWithEntries[] = [];
  const unread: string[] = [];
  for (const { file, text } of templates) {
    const plan = { path: planPath(file), text: withoutComments(text) };
    // The whole text is read first, so that a fault in the Turtle is told by the line that a person finds it on.
    const whole = readTurtle([{ path: file, text }]);
    const page = whole.ok ? await pageAsRead(plan, words.page, file) : whole;
    if (!page.ok) {
      unread.push(page.error.message);
    } else if (page.value === undefined) {
      unread.push(`${file}: It holds no plan.`);
    } else {
      plans.push(planIn(PROJECT, checkout, page.value));
    }
  }
  if (unread.length > 0) {
    return ok(unread);
  }
  const only = { repository: PROJECT, readWith: [PROJECT] };
  const project = await projectIn(cwd, fileSystem);
  if (!project.ok) {
    return project;
  }
  const checked = await checkPlans(
    { repositories: [PROJECT], plans, records: [], main: [], lists: { today: [only], onMain: [] } },
    ontology,
    placesIn(new Map([[PROJECT, project.value]]), fileSystem, words, NO_GIT),
    new Date(now).toISOString(),
  );
  return map(checked, linesOf);
}
