/**
 * The plans under one root or several, each with the name of its repository.
 *
 * @packageDocumentation
 */

import path, { posix } from 'node:path';

import type { FrontMatterGraph, PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import { errorCodeOf } from '../core/error-code.js';
import { withSlashes } from '../core/path-separators.js';
import type { CouldNotRunError } from './command-result.js';
import type { PlanWithEntries } from './entry-facts.js';
import {
  LEFT_BY_MACOS,
  type PlanFile,
  type PlanFileSystem,
  type ReadError,
  type TextFile,
} from './file-system.js';
import { isGoalFile } from './goals/goal-files.js';
import type { GoalFile } from './goals/read-goals.js';
import type { PageTerms } from './page-terms.js';
import { readTreeInPart } from './read-tree.js';
import { isTurtle, pageAsRead } from './turtle-page.js';
import type { FolderRead, ReadFiles, Unread, UnreadIn } from './unread.js';

/** Where a folder of plans is in the checkout that holds it. */
export interface Checkout {
  /** The top folder. */
  readonly top: string;
  /** The folder of plans, from the top, ended by `/`. */
  readonly plansFolder: string;
}

/**
 * A plan of a checkout, today or on main. A person is told its path from the top of the checkout. The
 * rules, which hold the form of the paths of each level, are told the path from the folder of plans.
 */
export const planIn = <TFile extends Pick<PlanFile, 'path'>>(
  repository: string,
  { plansFolder }: Checkout,
  file: TFile,
): TFile & Required<Pick<PlanText, 'repository' | 'pathInGraph'>> => ({
  ...file,
  repository,
  pathInGraph: posix.relative(plansFolder, file.path),
});

/** A repository's name, and the folder that holds its plans. */
export interface Root {
  readonly repository: string;
  readonly folder: string;
  /** Given for a repository that may have no folder of plans yet, and whose other files are read all the same. */
  readonly inCheckout?: Checkout;
}

/** Plans and decision records, and the name of every repository read, one that holds no plan among them. */
export interface PlanSet {
  readonly repositories: readonly string[];
  readonly plans: readonly PlanWithEntries[];
  readonly records: readonly PlanText[];
  /** The repositories whose register of requests was read. None where nothing is said of it. */
  readonly registers?: readonly string[];
  /** What the plans of main say, for each repository. */
  readonly main: readonly FrontMatterGraph[];
  /** The files of today that cannot be read as a plan. None where nothing is said of them. */
  readonly unread?: readonly UnreadIn[];
  /** Those of main. Each may be a plan that can be read today. */
  readonly unreadOnMain?: readonly UnreadIn[];
  /** The files with a fault that were left out. What can be read of them is given to the rules. */
  readonly withFault?: readonly PlanWithEntries[];
  /** True where the links were looked up before, with files that are now left out. */
  readonly isPartOfSet?: boolean;
  /** The ids that stand in files which are left out, to which a link may lead. */
  readonly idsElsewhere?: ReadonlySet<string>;
}

/** Letters, digits, hyphens, dots and underscores, starting with a letter or a digit. */
export const REPOSITORY_NAME = /^[A-Za-z0-9][A-Za-z0-9._-]*$/u;

function badName(message: string): Result<never, ReadError> {
  return err({ name: 'bad-root-name', message });
}

/** Refuse names that cannot end a repository's address, and a name given twice. */
function judgeNames(repositories: readonly string[]): Result<undefined, ReadError> {
  const seen = new Set<string>();
  for (const name of repositories) {
    if (!REPOSITORY_NAME.test(name)) {
      return badName(
        `"${name}" cannot name a repository. Use letters, digits, hyphens, dots and underscores, starting with a letter or a digit.`,
      );
    }
    if (seen.has(name)) {
      return badName(`"${name}" names two roots. Give each root a name of its own.`);
    }
    seen.add(name);
  }
  return ok(undefined);
}

/** What a root may hold beside its plans: words about them, the lists of the repository, and what macOS writes into a folder. */
const PASSED_OVER: ReadonlySet<string> = new Set(['README.md', 'repositories.json', LEFT_BY_MACOS]);

/** Whether a file of this name in a folder of plans is read as one. One of Markdown is, and is then refused. */
export const isPlanFile = (name: string): boolean =>
  (name.toLowerCase().endsWith('.md') && !PASSED_OVER.has(name)) || isTurtle(name);

/** Why something in a root is refused, when it is no plan and is not passed over. */
const whyNoPlan = (name: string): string | undefined =>
  PASSED_OVER.has(name)
    ? undefined
    : 'is no plan, which is Turtle in a file whose name ends in .ttl. Write it so if it is a plan, or move it out of the root.';

/** Say of a root that is no folder whose it is, and what to give in its place. */
function asRootError(repository: string, error: ReadError): ReadError {
  const code = error.cause === undefined ? undefined : errorCodeOf(error.cause);
  return code === 'ENOENT' || code === 'ENOTDIR'
    ? {
        ...error,
        name: 'missing-root',
        message: `The root "${repository}": ${error.message} Give the folder that holds its plans.`,
      }
    : error;
}

/** Give each plan that is Turtle as its page. One that holds no plan cannot be read either, since each file here is one. */
async function asPages(
  folder: string,
  files: readonly TextFile[],
  terms: PageTerms,
): Promise<ReadFiles> {
  const pages: PlanFile[] = [];
  const unread: Unread[] = [];
  for (const file of files) {
    const place = withSlashes(path.join(folder, file.path));
    const page = isTurtle(file.path) ? await pageAsRead(file, terms, place) : ok(file);
    if (!page.ok) {
      unread.push({ ...file, error: page.error });
    } else if (page.value === undefined) {
      const message = `${place}: It holds no plan, and lies in the folder of plans. Say in it of which level its plan is, or move it out of the root.`;
      unread.push({ ...file, error: { name: 'bad-plan', message } });
    } else {
      pages.push(page.value);
    }
  }
  return { files: pages, unread };
}

async function readRoot(
  { repository, folder, inCheckout }: Root,
  fileSystem: PlanFileSystem,
  terms: PageTerms,
): Promise<Result<FolderRead, CouldNotRunError>> {
  const read = await readTreeInPart(fileSystem, folder, isPlanFile, whyNoPlan);
  if (!read.ok && read.error.name === 'missing-file' && inCheckout !== undefined) {
    return ok({ files: [], unread: [], goals: [] });
  }
  if (!read.ok) {
    return err(asRootError(repository, read.error));
  }
  const { files } = read.value;
  const goals = files.filter(({ path: file }) => isGoalFile(file));
  const plans = files.filter(({ path: file }) => !isGoalFile(file));
  const pages = await asPages(folder, plans, terms);
  return ok({ files: pages.files, unread: [...read.value.unread, ...pages.unread], goals });
}

/** The plans under some roots, and what cannot be read as one there. */
interface PlansOfRoots extends Pick<PlanSet, 'plans' | 'repositories'> {
  readonly unread: readonly UnreadIn[];
  /** The files of goals of each root, which are no plans. */
  readonly goals: readonly GoalFile[];
}

/**
 * Read every plan under each root: each file, at any depth, whose name ends in `.ttl`, which is given
 * as its page. One that ends in `.md`, in any capitals, is given as it stands, and whoever surveys the
 * checkout refuses it with every other plan in Markdown, a `README.md` among them where it is one. A
 * `.DS_Store` is passed over, and anything else is given as unread, since it may be a plan saved under
 * another ending.
 *
 * The names of the roots are judged before anything is read. The first root that the disk does not give
 * ends the reading. Each thing in one that cannot be read as a plan is given with why, and is an error
 * beside what is found in the others.
 */
export async function readRoots(
  roots: readonly Root[],
  fileSystem: PlanFileSystem,
  terms: PageTerms,
): Promise<Result<PlansOfRoots, CouldNotRunError>> {
  const repositories = roots.map(({ repository }) => repository);
  const names = judgeNames(repositories);
  if (!names.ok) {
    return names;
  }
  const plans: PlanWithEntries[] = [];
  const unread: UnreadIn[] = [];
  const goals: GoalFile[] = [];
  for (const root of roots) {
    const read = await readRoot(root, fileSystem, terms);
    if (!read.ok) {
      return read;
    }
    const { repository } = root;
    plans.push(...read.value.files.map((file) => ({ repository, ...file })));
    unread.push(...read.value.unread.map((one) => ({ repository, ...one })));
    goals.push(...read.value.goals.map((file) => ({ repository, ...file })));
  }
  return ok({ repositories, plans, unread, goals });
}
