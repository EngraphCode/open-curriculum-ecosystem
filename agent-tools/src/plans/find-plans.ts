/**
 * Which files of a checkout are plans, by what their front matter gives as the `type`, or by a
 * field that only a plan has.
 *
 * @packageDocumentation
 */

import { splitFile } from '@oaknational/graph-ingest/front-matter';
import { mapErr, ok, type Result } from '@oaknational/result';
import { isAlias, isMap, isScalar, isSeq, parseAllDocuments } from 'yaml';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';
import { readOne, type PlanFileSystem, type TextFile } from './file-system.js';
import type { PlanWords } from './plan-words.js';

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

/**
 * The fields at the top of a front matter, as far as they can be read. One that is not closed, or
 * that is no good YAML, is read too: a plan with a fault in it is still a plan.
 */
function fieldsIn(text: string): readonly Field[] {
  const { isOpened, end, lines, typed } = splitFile(text.replace(BEFORE_THE_MARK, ''));
  if (!isOpened) {
    return [];
  }
  const source = (end === -1 ? lines.slice(1) : typed).join('\n');
  return [...parseAllDocuments(source, { uniqueKeys: false })].flatMap((document) =>
    isMap(document.contents)
      ? document.contents.items.map(({ key, value }) => ({
          key,
          value: isAlias(value) ? value.resolve(document) : value,
        }))
      : [],
  );
}

/** The words of the `type` of a file, each without the address that may stand before it. */
function typesIn(fields: readonly Field[]): readonly string[] {
  return fields
    .filter(({ key }) => isScalar(key) && key.value === 'type')
    .flatMap(({ value }) => (isSeq(value) ? value.items : [value]))
    .flatMap((value) => (isScalar(value) && typeof value.value === 'string' ? [value.value] : []))
    .map((word) => word.slice(Math.max(word.lastIndexOf('#'), word.lastIndexOf('/')) + 1));
}

/** Whether a text gives one of these words as its `type`. */
const isOfType = (fields: readonly Field[], words: ReadonlySet<string>): boolean =>
  typesIn(fields).some((word) => words.has(word));

/** Whether a text is a decision record or a thing in use, by its `type`. */
export const isRecordText = (text: string): boolean => isOfType(fieldsIn(text), RECORDS);

/** A text that has a field of a plan, and a `type` that nobody knows, or none. */
export interface Untold {
  readonly field: string;
  readonly types: readonly string[];
}

/** Tell whether a text is a plan. Nothing is said of one that is no plan. */
export function tellPlan(
  text: string,
  { levels, onlyInPlans }: PlanWords,
): 'plan' | Untold | undefined {
  const fields = fieldsIn(text);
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

/** Read each Markdown file of these. One that git lists and that is gone is taken out by this change. */
export async function readMarkdown(
  checkout: string,
  files: readonly string[],
  fileSystem: PlanFileSystem,
): Promise<Result<readonly TextFile[], CouldNotRunError>> {
  const texts: TextFile[] = [];
  for (const file of files.filter(isMarkdown)) {
    const read = await readOne(fileSystem, checkout, file);
    if (read.ok) {
      texts.push(read.value);
    } else if (read.error.name !== 'missing-file') {
      return read;
    }
  }
  return ok(texts);
}
