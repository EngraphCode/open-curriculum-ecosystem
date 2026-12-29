/**
 * Which files of a checkout are plans, by what their front matter gives as the `type`, or by a
 * field that only a plan has.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { lateFrontMatters, splitFile } from '@oaknational/graph-ingest/front-matter';
import { mapErr, ok, type Result } from '@oaknational/result';
import { isAlias, isMap, isScalar, isSeq, parseAllDocuments } from 'yaml';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';
import { readOne, type PlanFile, type PlanFileSystem, type TextFile } from './file-system.js';
import type { PageTerms } from './page-terms.js';
import type { PlanWords } from './plan-words.js';
import { isTurtle, pageAsRead, speaksOfPlans, typesFromTurtle } from './turtle-page.js';
import type { ReadFiles, Unread } from './unread.js';

/** The types of what a plan links to by its id, and that is no plan. */
const RECORDS: ReadonlySet<string> = new Set(['DecisionRecord', 'ThingInUse']);

const MARKDOWN = /\.(?:md|markdown|mdx)$/iu;

/** A field at the top of a front matter, as it was parsed. */
interface Field {
  readonly key: unknown;
  readonly value: unknown;
}

/** The fields at the top of a front matter, and whether all of it is good YAML. */
interface Read {
  readonly fields: readonly Field[];
  readonly isGood: boolean;
}

/** What an editor may leave before the first line, which would hide the front matter after it. */
const BEFORE_THE_MARK = /^\uFEFF?(?:[ \t]*\r?\n)*/u;

/** The text without what hides a front matter: that, and the null after each letter of a file in UTF-16. */
const laidBare = (text: string): string => text.replaceAll('\0', '').replace(BEFORE_THE_MARK, '');

/** The fields of some YAML, as far as they can be read. */
function readYaml(source: string): Read {
  const documents = [...parseAllDocuments(source, { uniqueKeys: false })];
  return {
    isGood: documents.every(({ errors }) => errors.length === 0),
    fields: documents.flatMap((document) =>
      isMap(document.contents)
        ? document.contents.items.map(({ key, value }) => ({
            key,
            value: isAlias(value) ? value.resolve(document) : value,
          }))
        : [],
    ),
  };
}

/**
 * The fields at the top of a front matter, as far as they can be read. One that is not closed, or
 * that is no good YAML, is read too: a plan with a fault in it is still a plan.
 */
function readTop(text: string): Read {
  const { isOpened, end, lines, typed } = splitFile(laidBare(text));
  if (!isOpened) {
    return { fields: [], isGood: false };
  }
  const { fields, isGood } = readYaml((end === -1 ? lines.slice(1) : typed).join('\n'));
  return { fields, isGood: isGood && end !== -1 };
}

/** The words of the `type` of a file, each without the address that may stand before it. */
function typesIn(fields: readonly Field[]): readonly string[] {
  return fields
    .filter(({ key }) => isScalar(key) && key.value === 'type')
    .flatMap(({ value }) => (isSeq(value) ? value.items : [value]))
    .flatMap((value) => (isScalar(value) && value.value !== null ? [value.source ?? ''] : []))
    .map((word) => word.slice(Math.max(word.lastIndexOf('#'), word.lastIndexOf('/')) + 1));
}

/** Whether a text gives one of these words as its `type`. */
const isOfType = (fields: readonly Field[], words: ReadonlySet<string>): boolean =>
  typesIn(fields).some((word) => words.has(word));

/** Whether a text is a decision record or a thing in use, by its `type`. */
export const isRecordText = (text: string): boolean => isOfType(readTop(text).fields, RECORDS);

/** A text that is taken for a plan, by a field or by its folder, and that has another `type`, or none. */
export interface Untold {
  /** The field that only a plan has, where that is what it is known by. */
  readonly field?: string;
  readonly types: readonly string[];
}

/** Tell whether a text is a plan. Nothing is said of one that is no plan. */
export function tellPlan(
  text: string,
  { levels, onlyInPlans }: PlanWords,
): 'plan' | Untold | undefined {
  const { fields } = readTop(text);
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
 * Tell what a file in the folder of plans is, where each file is a plan and a page about them gives
 * no `type`. One whose front matter cannot be read is a plan, and its reader says what is wrong.
 */
export function tellInFolder(
  text: string,
  isPlan: boolean,
  words: PlanWords,
): 'plan' | Untold | undefined {
  const { fields, isGood } = readTop(text);
  const types = typesIn(fields);
  if (types.some((type) => !words.levels.has(type)) || (isPlan && isGood && types.length === 0)) {
    return { types };
  }
  return isPlan ? 'plan' : tellPlan(text, words);
}

/** A front matter that something stands before, so that nothing would read it. */
export interface Late {
  readonly line: number;
  readonly types: readonly string[];
}

/** Find a front matter that comes late and gives a level of plan or, where any type is refused, a type. */
export function findLate(
  text: string,
  { levels }: PlanWords,
  isAnyRefused: boolean,
): Late | undefined {
  const bare = laidBare(text);
  const above = text.replaceAll('\0', '').split('\n').length - bare.split('\n').length;
  return lateFrontMatters(bare)
    .map(({ line, typed }) => ({ line: line + above, types: typesIn(readYaml(typed).fields) }))
    .find(({ types }) =>
      isAnyRefused ? types.length > 0 : types.some((type) => levels.has(type)),
    );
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
        message: `git does not list the files of ${checkout}, so a plan could be there and not be seen. Run \`git status\` there, and mend what it says.`,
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

/** How a file of Turtle is read as a page. */
interface ReadingTurtle {
  readonly terms: PageTerms;
  /** Whether a file lies in a folder that is left out, where a plan is counted and not judged. */
  readonly isOut: (file: string) => boolean;
}

/** The text that is judged of a file: that of the page, where it is Turtle. Nothing where that holds no plan. */
async function asPage(
  checkout: string,
  file: TextFile,
  { terms, isOut }: ReadingTurtle,
): Promise<Result<PlanFile | undefined, CouldNotRunError>> {
  if (!isTurtle(file.path)) {
    return ok(file);
  }
  // Another ontology in the checkout, with a fault in it or none, is no matter of the plans.
  if (!speaksOfPlans(file.text)) {
    return ok(undefined);
  }
  const place = path.join(checkout, file.path);
  return isOut(file.path) ? typesFromTurtle(file, terms, place) : pageAsRead(file, terms, place);
}

/**
 * Read each Markdown file of these, and each file of Turtle that holds a plan, as the page of the
 * plan. One that git lists and that is gone is taken out by this change. Each that is no good Turtle,
 * or no plan as it stands, is given with why.
 */
export async function readTexts(
  checkout: string,
  files: readonly string[],
  fileSystem: PlanFileSystem,
  turtle: ReadingTurtle,
): Promise<Result<ReadFiles, CouldNotRunError>> {
  const texts: PlanFile[] = [];
  const unread: Unread[] = [];
  for (const file of files.filter((one) => isMarkdown(one) || isTurtle(one))) {
    const read = await readOne(fileSystem, checkout, file);
    if (!read.ok && read.error.name === 'missing-file') {
      continue;
    }
    if (!read.ok) {
      return read;
    }
    const page = await asPage(checkout, read.value, turtle);
    if (!page.ok) {
      unread.push({ path: file, error: page.error });
    } else if (page.value !== undefined) {
      texts.push(page.value);
    }
  }
  return ok({ files: texts, unread });
}
