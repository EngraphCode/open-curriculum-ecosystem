/**
 * A plan that is held as Turtle, given back as the text of its page, so that everything after the
 * reading of the file is the same for both: the loader, the rules and the marks.
 *
 * What a page could not say as the Turtle does is refused here. What a page could say, and may not,
 * such as a field that the program works out or a term with no word, is given as a page has it, and
 * the loader judges it. So is each comment, which stands in the front matter of the page.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import { err, map, ok, type Result } from '@oaknational/result';
import { stringify } from 'yaml';

import type { CouldNotRunError } from './command-result.js';
import type { PlanFile, TextFile } from './file-system.js';
import type { PageTerms } from './page-terms.js';
import { commentsIn, readTurtle } from './read-turtle.js';
import { misreadIn } from './turtle-as-read.js';
import { bodyOf, SUMMARY } from './turtle-body.js';
import { fieldsIn, LEFT_EMPTY, leaveEmpty, refuseUnplaced, type Walk } from './turtle-fields.js';
import { wholePlan } from './turtle-gains.js';
import { isUntyped, levelsIn, plansIn, saidIn } from './turtle-subjects.js';
import { PLAN } from './vocabulary.js';

const TURTLE = /\.ttl$/iu;

/** Whether a file is Turtle, by its name. */
export const isTurtle = (file: string): boolean => TURTLE.test(file);

/**
 * Whether a text of Turtle can speak of a plan at all, before it is parsed: every term of one starts
 * with this. A plan written with a base address and a prefix relative to it would be missed. No file
 * of ours is written so.
 */
export const speaksOfPlans = (text: string): boolean => text.includes(PLAN);

/** The page of a plan, with what the file says of the plan's entries and gains, which no page has. */
type PlanPage = Required<PlanFile>;

/** The text of a page, the statements that it is made from, and those that are set aside. */
interface Page extends Pick<PlanPage, 'text' | 'setAside' | 'gains'> {
  readonly quads: readonly Quad[];
}

/** The page of the one plan that a file holds, with the comments of the file. */
function pageOf(plan: string, walk: Walk, comments: readonly string[]): string {
  const { terms, said, faults } = walk;
  const own = said.get(plan) ?? [];
  const front = fieldsIn(plan, walk, new Set([SUMMARY, LEFT_EMPTY, ...terms.headings.keys()]));
  leaveEmpty(own, front, faults);
  const body = bodyOf(own, terms, faults);
  refuseUnplaced(walk);
  // No line is folded, and no list is set in, so that the front matter is as short as it can be read.
  const yaml = stringify(front, { lineWidth: 0, indentSeq: false, singleQuote: true });
  const noted = comments.map((comment) => `# ${comment.trim()}\n`).join('');
  return `---\n${noted}${yaml}---\n\n${body}\n`;
}

/** Say of a file, by the name that a person is told it by, what is wrong in it, each thing once. */
const refused = (place: string, faults: readonly string[]): Result<never, CouldNotRunError> =>
  err({ name: 'bad-plan', message: `${place}: ${[...new Set(faults)].join(' ')}` });

/**
 * Say of a file of Turtle that is not judged no more than of which levels its plans are, whatever else
 * is in it: a plan may name a file in a repository whose plans are not read. Nothing where it speaks of no plan.
 * One that is no Turtle is refused, since it cannot be told whether it holds a plan.
 *
 * @param place - the file as a person is told it, by which an error names it
 */
export function typesFromTurtle(
  { path, text }: TextFile,
  terms: PageTerms,
  place: string,
): Result<TextFile | undefined, CouldNotRunError> {
  const quads = readTurtle([{ path: place, text }]);
  if (!quads.ok) {
    return quads;
  }
  const types = levelsIn(quads.value, terms).flatMap(
    ({ object }) => terms.words.get(object.value) ?? [],
  );
  return ok(
    types.length === 0
      ? undefined
      : { path, text: `---\n${stringify({ type: [...new Set(types)] })}---\n` },
  );
}

/** Make the page of the plan that a file of Turtle holds, with the statements of the file. */
function pageIn(
  { text }: TextFile,
  terms: PageTerms,
  place: string,
): Result<Page | undefined, CouldNotRunError> {
  const parsed = readTurtle([{ path: place, text }]);
  if (!parsed.ok) {
    return parsed;
  }
  const { quads, setAside, gains, faults } = wholePlan(parsed.value, terms);
  if (faults.length > 0) {
    return refused(place, faults);
  }
  const said = saidIn(quads);
  const plans = plansIn(quads, terms);
  const [plan, ...more] = plans;
  if (plan === undefined) {
    return isUntyped(said, terms)
      ? refused(place, [
          'It has a field that only a plan has, and no plan. Say of the plan of which level it is.',
        ])
      : ok(undefined);
  }
  if (more.length > 0) {
    return refused(place, [
      `It holds ${String(plans.length)} plans. Give each plan a file of its own.`,
    ]);
  }
  const comments = commentsIn({ path: place, text });
  if (!comments.ok) {
    return comments;
  }
  const words = new Set(terms.words.values());
  const walk: Walk = { terms, words, said, placed: new Set(), passedOn: [], faults: [] };
  const page = pageOf(plan, walk, comments.value);
  return walk.faults.length === 0
    ? ok({ text: page, quads, setAside, gains })
    : refused(place, walk.faults);
}

/**
 * Make the page of the plan that a file of Turtle holds, under the same path. Nothing where the
 * file speaks of no plan. A plan of today is read by {@link pageAsRead}, which judges more.
 *
 * @param place - the file as a person is told it, by which an error names it
 */
export function pageFromTurtle(
  file: TextFile,
  terms: PageTerms,
  place: string,
): Result<PlanPage | undefined, CouldNotRunError> {
  return map(
    pageIn(file, terms, place),
    (page) =>
      page && { path: file.path, text: page.text, setAside: page.setAside, gains: page.gains },
  );
}

/** Make the page as {@link pageFromTurtle} does, and refuse one that the loader would read as something else. */
export async function pageAsRead(
  file: TextFile,
  terms: PageTerms,
  place: string,
): Promise<Result<PlanPage | undefined, CouldNotRunError>> {
  const page = pageIn(file, terms, place);
  if (!page.ok) {
    return page;
  }
  if (page.value === undefined) {
    return ok(undefined);
  }
  const { text, quads, setAside, gains } = page.value;
  const misread = await misreadIn(text, quads, terms);
  return misread.length === 0
    ? ok({ path: file.path, text, setAside, gains })
    : refused(place, misread);
}
