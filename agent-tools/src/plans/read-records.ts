/**
 * The files that a plan links to by their ids, and that are no plans: the decision records of a
 * repository, and its things in use.
 *
 * @packageDocumentation
 */

import path, { posix } from 'node:path';

import type { PlanText } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import { withSlashes } from '../core/path-separators.js';
import type { CouldNotRunError } from './command-result.js';
import { LEFT_BY_MACOS, type TextFile } from './file-system.js';
import { hasLateRecord, isMarkdown, isRecordText } from './find-plans.js';
import type { PageTerms } from './page-terms.js';
import { isNotRead } from './plan-lists.js';
import { checkoutOf, type Sources } from './read-lists.js';
import { planIn, type Root } from './read-roots.js';
import { readTreeInPart } from './read-tree.js';
import { readTurtle } from './read-turtle.js';
import { isTurtle, pageAsRead } from './turtle-page.js';
import { levelsIn, RECORD_CLASSES } from './turtle-subjects.js';
import type { Unread, UnreadIn } from './unread.js';

/** The records that were read, and each other file, with why it is none. */
interface RecordsRead {
  readonly records: readonly PlanText[];
  readonly unread: readonly UnreadIn[];
}

/** What a file is called that is no record, as a tree calls one that does not belong in it. */
const STRAY = 'stray-file';

/** Said after the path of a file that is no record. */
const NO_RECORD =
  'is no record, and lies in a folder of records. Give it the type `DecisionRecord` or `ThingInUse`, in the front matter of a page whose name ends in .md or in Turtle whose name ends in .ttl, or move it out of the folder.';

/** Whether a file of this name is looked into for a record. */
const mayBeRecord = (name: string): boolean => isMarkdown(name) || isTurtle(name);

/** Why something of this name, which is no page and no Turtle, is refused. */
const whyNoRecord = (name: string): string | undefined =>
  name === LEFT_BY_MACOS ? undefined : NO_RECORD;

const noRecord = (place: string): Result<never, CouldNotRunError> =>
  err({ name: STRAY, message: `${place} ${NO_RECORD}` });

const badRecord = (place: string, why: string): Result<never, CouldNotRunError> =>
  err({ name: 'bad-record', message: `${place}: ${why}` });

/** Give the record that a file of Turtle holds as its page, by the way in which a plan is. */
async function recordInTurtle(
  file: TextFile,
  page: PageTerms,
  place: string,
): Promise<Result<TextFile, CouldNotRunError>> {
  const said = readTurtle([{ path: place, text: file.text }]);
  if (!said.ok) {
    return said;
  }
  const terms = { ...page, levels: RECORD_CLASSES };
  const records = new Set(levelsIn(said.value, terms).map(({ subject }) => subject.value));
  if (records.size > 1) {
    return badRecord(
      place,
      `It holds ${String(records.size)} records. Give each a file of its own.`,
    );
  }
  const read = records.size === 0 ? ok(undefined) : await pageAsRead(file, terms, place);
  if (!read.ok) {
    return err({ ...read.error, name: 'bad-record' });
  }
  if (read.value === undefined) {
    return noRecord(place);
  }
  const { text, setAside, gains } = read.value;
  // The rules are given these of a plan alone, so those of a record would be passed over in silence.
  return setAside.length + gains.length > 0
    ? badRecord(
        place,
        'A record has each field in one text, and no entry, wait, order of a list or gain. Write it so.',
      )
    : ok({ path: file.path, text });
}

/** Give the record that a file holds, as a page, or say why it holds none. */
async function recordIn(
  file: TextFile,
  page: PageTerms,
  place: string,
): Promise<Result<TextFile, CouldNotRunError>> {
  if (isTurtle(file.path)) {
    return recordInTurtle(file, page, place);
  }
  if (!isRecordText(file.text)) {
    return noRecord(place);
  }
  return hasLateRecord(file.text)
    ? badRecord(place, 'It holds another record further down. Give each a file of its own.')
    : ok(file);
}

/** Read each file of one folder of records, by its path from there. */
async function readFolder(
  folder: string,
  { fileSystem, words }: Pick<Sources, 'fileSystem' | 'words'>,
): Promise<
  Result<
    { readonly files: readonly TextFile[]; readonly unread: readonly Unread[] },
    CouldNotRunError
  >
> {
  const read = await readTreeInPart(fileSystem, folder, mayBeRecord, whyNoRecord);
  if (!read.ok) {
    return read;
  }
  const files: TextFile[] = [];
  const unread: Unread[] = [...read.value.unread];
  for (const file of read.value.files) {
    const record = await recordIn(file, words.page, withSlashes(path.join(folder, file.path)));
    if (record.ok) {
      files.push(record.value);
    } else {
      unread.push({ ...file, error: record.error });
    }
  }
  return ok({ files, unread });
}

/**
 * Read every decision record and thing in use under each folder: each page of Markdown and each file of
 * Turtle, at any depth, that gives one of the two as its type. Every other file is given with why it is none,
 * also a page of words about the records, since a record whose type is missing looks the same. Only what macOS
 * leaves there is passed over, and what is neither Turtle nor a record in the folder of old pages. Whoever has
 * read a file of these as something else, such as a plan, takes it out.
 */
export async function readRecords(
  roots: readonly Root[],
  sources: Sources,
): Promise<Result<RecordsRead, CouldNotRunError>> {
  const records: PlanText[] = [];
  const unread: UnreadIn[] = [];
  for (const root of roots) {
    const read = await readFolder(root.folder, sources);
    if (!read.ok) {
      return read;
    }
    const checkout = checkoutOf(root, sources);
    if (!checkout.ok) {
      return checkout;
    }
    const fromTop = <TFile extends Pick<TextFile, 'path'>>(file: TFile) =>
      planIn(root.repository, checkout.value, {
        ...file,
        path: posix.join(checkout.value.plansFolder, file.path),
      });
    records.push(...read.value.files.map((file) => ({ ...fromTop(file), isRecord: true })));
    unread.push(
      ...read.value.unread
        .map(fromTop)
        .filter((one) => one.error.name !== STRAY || !isNotRead(one.path)),
    );
  }
  return ok({ records, unread });
}
