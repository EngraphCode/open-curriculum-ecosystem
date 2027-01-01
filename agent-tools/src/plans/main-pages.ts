/**
 * What main held as Turtle, read as today's is: each plan as the text of its page, and the plan that
 * has gone from one form to the other since, which git does not show as moved.
 *
 * @packageDocumentation
 */

import { err, map, ok, type Result } from '@oaknational/result';

import type { TextFile, WithEntries } from './file-system.js';
import { isMarkdown, tellPlan } from './find-plans.js';
import type { PlanWords } from './plan-words.js';
import { isTurtle, pageFromTurtle, speaksOfPlans, typesFromTurtle } from './turtle-page.js';

/** A file of main as a page, with the statements by which its plan has the gains of the file. */
type PageThen = TextFile & Required<Pick<WithEntries, 'gains'>>;

/** Whether a file of main may hold a plan, by its name. */
export const mayHoldPlan = (file: string): boolean => isMarkdown(file) || isTurtle(file);

/**
 * Give the page that a file of main is judged by: the file itself, or one that is made where it is Turtle. Nothing where
 * that holds no plan, but in the folder of plans, where each file is one, it is said to be a fault.
 */
function pageThen(
  file: TextFile,
  isInFolder: boolean,
  { page: terms }: PlanWords,
): Result<PageThen | undefined, string> {
  if (!isTurtle(file.path)) {
    return ok({ ...file, gains: [] });
  }
  // Another ontology on main, with a fault in it or none, is no matter of the plans.
  if (!isInFolder && !speaksOfPlans(file.text)) {
    return ok(undefined);
  }
  const page = pageFromTurtle(file, terms, file.path);
  if (!page.ok) {
    return err(page.error.message);
  }
  return page.value === undefined && isInFolder
    ? err(`${file.path}: It holds no plan, and lies in the folder of plans.`)
    : ok(page.value);
}

/** Give what is read of each file that holds something, by its path, or name every file that cannot be read. */
function eachThen<Read>(
  held: ReadonlyMap<string, string>,
  read: (file: TextFile) => Result<Read | undefined, string>,
): Result<ReadonlyMap<string, Read>, readonly string[]> {
  const pages = new Map<string, Read>();
  const faults: string[] = [];
  for (const [path, text] of held) {
    const page = read({ path, text });
    if (!page.ok) {
      faults.push(page.error);
    } else if (page.value !== undefined) {
      pages.set(path, page.value);
    }
  }
  return faults.length === 0 ? ok(pages) : err(faults);
}

/**
 * Give each file as its page, by its path. Every file of Turtle that speaks of a plan and
 * cannot be read as one is named, since its agreement would be gone with it.
 */
export const pagesThen = (
  held: ReadonlyMap<string, string>,
  isInFolder: (file: string) => boolean,
  words: PlanWords,
): Result<ReadonlyMap<string, PageThen>, readonly string[]> =>
  eachThen(held, (file) => pageThen(file, isInFolder(file.path), words));

/**
 * Name the files that are plans in a folder that is left to another check, where they are counted
 * and not judged. One that speaks of a plan and is no Turtle is named as a fault, as it is today.
 */
export const plansThere = (
  held: ReadonlyMap<string, string>,
  words: PlanWords,
): Result<readonly string[], readonly string[]> =>
  map(
    eachThen(held, (file) => {
      if (!isTurtle(file.path)) {
        return ok(tellPlan(file.text, words) === undefined ? undefined : file.text);
      }
      const types = speaksOfPlans(file.text)
        ? typesFromTurtle(file, words.page, file.path)
        : ok(undefined);
      return types.ok ? ok(types.value?.text) : err(types.error.message);
    }),
    (plans) => [...plans.keys()],
  );

/** The path of a file without its ending. */
const withoutEnding = (file: string): string => file.slice(0, file.lastIndexOf('.'));

/**
 * Where each plan of main is now that was a page and is Turtle, or was Turtle and is a page, at the
 * same path but for the ending. It has gone from its old path, and nothing of main was at the new one.
 *
 * @param before - the path of each plan that main had
 * @param now - the path of each page of today, and of each plan in Turtle
 */
export function inAnotherForm(
  before: ReadonlySet<string>,
  now: ReadonlySet<string>,
): ReadonlyMap<string, string> {
  const came = [...now].filter((file) => !before.has(file));
  const cameAs = (wanted: (file: string) => boolean): ReadonlyMap<string, string> =>
    new Map(came.filter(wanted).map((file) => [withoutEnding(file), file]));
  const pages = cameAs(isMarkdown);
  const turtle = cameAs(isTurtle);
  return new Map(
    [...before]
      .filter((file) => !now.has(file))
      .flatMap((file): readonly (readonly [string, string])[] => {
        const there = (isTurtle(file) ? pages : turtle).get(withoutEnding(file));
        return there === undefined ? [] : [[file, there]];
      }),
  );
}
