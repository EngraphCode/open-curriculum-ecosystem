/**
 * Which files of a checkout are plans, by what their front matter gives as the `type`, or by a
 * field that only a plan has.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { idsStandingIn, lateFrontMatters, splitFile } from '@oaknational/graph-ingest/front-matter';
import { mapErr, ok, type Result } from '@oaknational/result';
import { isAlias, isMap, isScalar, isSeq, parseAllDocuments } from 'yaml';

import type { GitRunner } from '../coordination/git.js';
import { withSlashes } from '../core/path-separators.js';
import type { CouldNotRunError } from './command-result.js';
import { readOne, type PlanFile, type PlanFileSystem, type TextFile } from './file-system.js';
import type { PageTerms } from './page-terms.js';
import type { PlanWords } from './plan-words.js';
import { idsInTurtle } from './turtle-id.js';
import { isTurtle, pageAsRead, speaksOfPlans, typesFromTurtle } from './turtle-page.js';
import { asUnread, type ReadFiles, type Unread } from './unread.js';

/** The types of what a plan links to by its id, and that is no plan. */
const RECORDS: ReadonlySet<string> = new Set(['DecisionRecord', 'ThingInUse']);

const MARKDOWN = /\.(?:md|markdown|mdx)$/iu;

/** A field at the top of a front matter, as it was parsed. */
interface Field {
  readonly key: unknown;
  readonly value: unknown;
}

/** What an editor may leave before the first line, which would hide the front matter after it. */
const BEFORE_THE_MARK = /^\uFEFF?(?:[ \t]*\r?\n)*/u;

/** The text without what hides a front matter: that, and the null after each letter of a file in UTF-16. */
const laidBare = (text: string): string => text.replaceAll('\0', '').replace(BEFORE_THE_MARK, '');

/** The fields at the top of some YAML, as far as they can be read. */
const readYaml = (source: string): readonly Field[] =>
  [...parseAllDocuments(source, { uniqueKeys: false })].flatMap((document) => {
    const { items } = isMap(document.contents) ? document.contents : { items: [] };
    return items.map(({ key, value }) => ({
      key,
      value: isAlias(value) ? value.resolve(document) : value,
    }));
  });

/**
 * The fields at the top of a front matter, as far as they can be read. One that is not closed, or
 * that is no good YAML, is read too: a plan with a fault in it is still a plan.
 */
function readTop(text: string): readonly Field[] {
  const { isOpened, end, lines, typed } = splitFile(laidBare(text));
  if (!isOpened) {
    return [];
  }
  return readYaml((end === -1 ? lines.slice(1) : typed).join('\n'));
}

/** The words of the `type` of a file, each without the address that may stand before it. */
function typesIn(fields: readonly Field[]): readonly string[] {
  return fields
    .filter(({ key }) => isScalar(key) && key.value === 'type')
    .flatMap(({ value }) => (isSeq(value) ? value.items : [value]))
    .flatMap((value) => (isScalar(value) && value.value !== null ? [value.source ?? ''] : []))
    .map((word) => word.slice(Math.max(word.lastIndexOf('#'), word.lastIndexOf('/')) + 1));
}

/** The ids that a text gives its plan, of which a good one has one. What has not the form of an id is none. */
export const idsGivenIn = (text: string): readonly string[] =>
  readTop(text)
    .filter(({ key }) => isScalar(key) && key.value === 'id')
    .flatMap(({ value }) => (isScalar(value) ? idsStandingIn(String(value.value)) : []));

/**
 * The ids by which a file is known: those that its text gives its plan, and that of main only where it gives
 * none, since another plan may stand in its place.
 */
export function idsOfFile({
  idBefore,
  text = '',
}: {
  readonly idBefore?: string;
  readonly text?: string;
}): readonly string[] {
  const given = idsGivenIn(text);
  return given.length > 0 || idBefore === undefined ? given : [idBefore];
}

/**
 * The id by which a file that cannot be read is known: the one that its text gives its plan, and the one
 * that its path had on main only where the text gives none. Of several in one text, that of the path is meant.
 */
export function idKnownOf(
  { path: file, text = '' }: Pick<Unread, 'path' | 'text'>,
  before: string | undefined,
  { page }: PlanWords,
): string | undefined {
  const given = isTurtle(file) ? idsInTurtle(text, page.levels) : idsGivenIn(text);
  return before !== undefined && given.includes(before) ? before : (given[0] ?? before);
}

/** Whether a text gives one of these words as its `type`. */
const isOfType = (fields: readonly Field[], words: ReadonlySet<string>): boolean =>
  typesIn(fields).some((word) => words.has(word));

/** Whether a text is a decision record or a thing in use, by its `type`. */
export const isRecordText = (text: string): boolean => isOfType(readTop(text), RECORDS);

/** A text that is taken for a plan by a field, and that has another `type`, or none. */
export interface Untold {
  /** The field that only a plan has. */
  readonly field: string;
  readonly types: readonly string[];
}

/** Tell whether a text is a plan. Nothing is said of one that is no plan. */
export function tellPlan(
  text: string,
  { levels, onlyInPlans }: PlanWords,
): 'plan' | Untold | undefined {
  const fields = readTop(text);
  if (isOfType(fields, levels)) {
    return 'plan';
  }
  const field = fields
    .flatMap(({ key }) => (isScalar(key) && typeof key.value === 'string' ? [key.value] : []))
    .find((word) => onlyInPlans.has(word));
  return field === undefined || isOfType(fields, RECORDS)
    ? undefined
    : { field, types: typesIn(fields) };
}

/**
 * Whether a page of Markdown in the folder of plans is more than words about them: it gives a `type`,
 * whichever that is, or holds what only a plan has.
 */
export const isMoreThanWords = (text: string, words: PlanWords): boolean =>
  typesIn(readTop(text)).length > 0 || tellPlan(text, words) !== undefined;

/** The words of the `type` of each front matter that something stands before. */
const lateTypesIn = (text: string): readonly string[] =>
  lateFrontMatters(laidBare(text)).flatMap(({ typed }) => typesIn(readYaml(typed)));

/** Whether a text has such a front matter that gives a level of plan or, where any type is refused, a type. */
export const hasLatePlan = (text: string, { levels }: PlanWords, isAnyRefused: boolean): boolean =>
  lateTypesIn(text).some((type) => isAnyRefused || levels.has(type));

/** Whether a text has such a front matter that gives the type of a record. */
export const hasLateRecord = (text: string): boolean =>
  lateTypesIn(text).some((type) => RECORDS.has(type));

/** Whether a file holds a plan, in whatever form and with whatever fault, by what is in it. */
export function holdsPlan({ path: file, text }: TextFile, words: PlanWords): boolean {
  if (isMarkdown(file)) {
    return tellPlan(text, words) !== undefined || hasLatePlan(text, words, false);
  }
  if (!isTurtle(file) || !speaksOfPlans(text)) {
    return false;
  }
  const types = typesFromTurtle({ path: file, text }, words.page, file);
  // One that speaks of plans and cannot be read is taken for a plan, so that it is not passed over in silence.
  return !types.ok || types.value !== undefined;
}

export const isMarkdown = (file: string): boolean => MARKDOWN.test(file);

/** The path of every file of a checkout, from its top: those that git has, and new ones that it does not ignore. */
export function filesOf(
  checkout: string,
  runGit: GitRunner,
): Result<readonly string[], CouldNotRunError> {
  const listed = runGit(['ls-files', '-z', '--cached', '--others', '--exclude-standard'], checkout);
  return listed.ok
    ? ok([...new Set(listed.value.split('\0'))].filter((file) => file !== ''))
    : mapErr(listed, (cause): CouldNotRunError => ({
        name: 'no-list-of-files',
        message: `git does not list the files of ${withSlashes(checkout)}, so a plan could be there and not be seen. Run \`git status\` there, and mend what it says.`,
        cause,
      }));
}

/**
 * Name each file that was read from the disk as git names it. A Mac can hold a name with its accents
 * apart where git gives it with them joined, and the file would then be read twice, as its own copy.
 */
export function asGitSpells<T extends Pick<TextFile, 'path'>>(
  read: readonly T[],
  files: readonly string[],
): readonly T[] {
  const inGit = new Set(files);
  const spelled = new Map(files.map((file) => [file.normalize('NFC'), file]));
  return read.map((file) =>
    inGit.has(file.path)
      ? file
      : { ...file, path: spelled.get(file.path.normalize('NFC')) ?? file.path },
  );
}

/** The text that is judged of a file: that of the page, where it is Turtle. Nothing where that holds no plan. */
async function asPage(
  checkout: string,
  file: TextFile,
  terms: PageTerms,
): Promise<Result<PlanFile | undefined, CouldNotRunError>> {
  if (!isTurtle(file.path)) {
    return ok(file);
  }
  // Another ontology in the checkout, with a fault in it or none, is no matter of the plans.
  if (!speaksOfPlans(file.text)) {
    return ok(undefined);
  }
  return pageAsRead(file, terms, withSlashes(path.join(checkout, file.path)));
}

/**
 * Read each Markdown file of these as it stands, and each file of Turtle that holds a plan as the page
 * of the plan. One that git lists and that is gone is taken out by this change. Each that the disk does not
 * give, that is no UTF-8 or no good Turtle, or that is no plan as it stands, is given with why.
 */
export async function readTexts(
  checkout: string,
  files: readonly string[],
  fileSystem: PlanFileSystem,
  terms: PageTerms,
): Promise<ReadFiles> {
  const texts: PlanFile[] = [];
  const unread: Unread[] = [];
  for (const file of files.filter((one) => isMarkdown(one) || isTurtle(one))) {
    const read = await readOne(fileSystem, checkout, file);
    if (!read.ok && read.error.name === 'missing-file') {
      continue;
    }
    if (!read.ok) {
      unread.push(asUnread(file, read.error));
      continue;
    }
    const page = await asPage(checkout, read.value, terms);
    if (!page.ok) {
      unread.push({ ...read.value, error: page.error });
    } else if (page.value !== undefined) {
      texts.push(page.value);
    }
  }
  return { files: texts, unread };
}
