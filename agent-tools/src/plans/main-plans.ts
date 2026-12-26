/**
 * What stood on main: the one place that reads it. Its plans are found by the rule by which those
 * of today are found, with the lists as they stood there, and go through the same loader.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import {
  loadFrontMatter,
  type FrontMatterError,
  type FrontMatterOptions,
  type PlanText,
} from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { isMarkdown, tellPlan } from './find-plans.js';
import { commitOfMain, type Compared } from './main-commit.js';
import { pastOf, textThen, type Past } from './main-files.js';
import { foldersNotRead, LIST_PATH, readPlanLists, type PlanLists } from './plan-lists.js';
import type { PlanWords } from './plan-words.js';
import { onOneLine } from './print.js';
import { isPlanFile, type Checkout } from './read-roots.js';
import { PLAN } from './vocabulary.js';

/** A repository as it stands today, whose past is asked for. */
interface Today {
  readonly repository: string;
  readonly checkout: Checkout;
  readonly lists: PlanLists;
  /** The text of every Markdown file, by its path from the top. */
  readonly texts: ReadonlyMap<string, string>;
}

/** What a file on main is known for a plan by, and read with. */
export interface Reading extends Omit<Compared, 'top'> {
  readonly words: PlanWords;
  readonly forms: FrontMatterOptions;
}

/** What main held of one repository. */
interface OnMain {
  /** Every folder that its lists named. */
  readonly folders: ReadonlySet<string>;
  /** The id that a file had there, by its path now from the top, also where it was moved. */
  readonly ids: ReadonlyMap<string, string>;
}

const ANOTHER_COMMIT =
  'If main itself has the fault, give with `--against` the last commit of it that has none.';

/**
 * The lists as they stood. Main has none until the change that brings them is merged. Until then no
 * plan there was read by this check, and the lists of that change say which ones are to be.
 */
function listsThen(
  past: Past,
  { repository, lists, texts }: Today,
): Result<{ readonly lists: PlanLists; readonly folders: OnMain['folders'] }, CouldNotRunError> {
  if (!past.files.includes(LIST_PATH)) {
    return ok({ lists, folders: new Set() });
  }
  const text = textThen(past, LIST_PATH, texts);
  if (!text.ok) {
    return text;
  }
  const then = readPlanLists(`${repository}/${LIST_PATH}`, text.value);
  return then.ok
    ? ok({ lists: then.value, folders: new Set(foldersNotRead(then.value)) })
    : err({
        name: 'bad-lists-on-main',
        message: `${then.error.message}. That is how it stood on main at ${past.commit}, so it cannot be told which plans main had. ${ANOTHER_COMMIT}`,
      });
}

/** Say that a file on main cannot be read, and what is wrong with it. */
const unreadable = (
  { repository }: Today,
  { commit }: Past,
  why: readonly string[],
): Result<never, CouldNotRunError> =>
  err({
    name: 'unreadable-on-main',
    message: onOneLine(
      `${repository}: main at ${commit} has plans that cannot be read, so today's cannot be compared with them: ${why.join(' ')} ${ANOTHER_COMMIT}`,
    ),
  });

/** Every plan that main had, by its path from the top. */
function plansThen(
  past: Past,
  today: Today,
  notRead: readonly string[],
  words: PlanWords,
): Result<ReadonlyMap<string, string>, CouldNotRunError> {
  const plans = new Map<string, string>();
  const untold: string[] = [];
  const isOut = (file: string): boolean => notRead.some((folder) => file.startsWith(folder));
  for (const file of past.files.filter((one) => isMarkdown(one) && !isOut(one))) {
    const text = textThen(past, file, today.texts);
    if (!text.ok) {
      return text;
    }
    const isInFolder =
      file.startsWith(today.checkout.plansFolder) && isPlanFile(posix.basename(file));
    const told = isInFolder ? 'plan' : tellPlan(text.value, words);
    if (told === 'plan') {
      plans.set(file, text.value);
    } else if (told !== undefined) {
      untold.push(
        `${file}: it has \`${told.field}\`, which only a plan has, and no known \`type\`.`,
      );
    }
  }
  return untold.length === 0 ? ok(plans) : unreadable(today, past, untold);
}

/** Refuse a plan of main that is still there, in a folder that is not read now: no rule would see that it went. */
function refuseHidden(
  { moved }: Past,
  { repository, lists, texts }: Today,
  plans: Iterable<string>,
): Result<undefined, CouldNotRunError> {
  const notRead = foldersNotRead(lists);
  const hidden = [...plans]
    .map((file) => moved.get(file) ?? file)
    .filter((file) => texts.has(file) && notRead.some((folder) => file.startsWith(folder)));
  return hidden.length === 0
    ? ok(undefined)
    : err({
        name: 'hidden-plan',
        message: onOneLine(
          `${repository}: these plans are read on main, and now lie in a folder that ${LIST_PATH} leaves out, so nothing would say that they went: ${hidden.join(', ')}. Take the entry out, or put the plans back where they are read. A plan that is to go is ended or taken out as a plan.`,
        ),
      });
}

const faultInWords = (error: FrontMatterError): string =>
  'path' in error ? `${error.path}: ${error.message}` : error.message;

/** The id of each plan, by the file that it was read from, once every plan could be read. */
async function idsThen(
  past: Past,
  today: Today,
  plans: ReadonlyMap<string, string>,
  forms: FrontMatterOptions,
): Promise<Result<ReadonlyMap<string, string>, CouldNotRunError>> {
  const { repository } = today;
  const files = [...plans].map(([path, text]): PlanText => ({ repository, path, text }));
  const loaded = await loadFrontMatter(files, { ...forms, mayLinkElsewhere: true });
  if (!loaded.ok) {
    return unreadable(today, past, loaded.error.map(faultInWords));
  }
  const { quads, origins } = loaded.value;
  return ok(
    new Map(
      quads
        .filter(({ predicate }) => predicate.value === `${PLAN}readFrom`)
        .flatMap(({ subject: { value } }): readonly (readonly [string, string])[] => {
          const file = origins.get(value)?.path;
          return file === undefined ? [] : [[file, value.slice(forms.base.length)]];
        }),
    ),
  );
}

/** Read what one commit of main held of a repository. */
async function readPast(
  past: Past,
  today: Today,
  { words, forms }: Pick<Reading, 'words' | 'forms'>,
): Promise<Result<OnMain, CouldNotRunError>> {
  const lists = listsThen(past, today);
  if (!lists.ok) {
    return lists;
  }
  const plans = plansThen(past, today, foldersNotRead(lists.value.lists), words);
  if (!plans.ok) {
    return plans;
  }
  const hidden = refuseHidden(past, today, plans.value.keys());
  if (!hidden.ok) {
    return hidden;
  }
  const ids = await idsThen(past, today, plans.value, forms);
  if (!ids.ok) {
    return ids;
  }
  const moves = [...past.moved].flatMap(([before, now]) => {
    const id = ids.value.get(before);
    return id === undefined ? [] : [[now, id] as const];
  });
  return ok({ folders: lists.value.folders, ids: new Map([...ids.value, ...moves]) });
}

/** Read what main held of a repository, or say why it cannot be told. */
export async function readMain(
  today: Today,
  { against, runGit, ...reading }: Reading,
): Promise<Result<OnMain, CouldNotRunError>> {
  const compared = { top: today.checkout.top, against, runGit };
  const commit = commitOfMain(compared);
  if (!commit.ok) {
    return commit;
  }
  if (commit.value === undefined) {
    return ok({ folders: new Set(), ids: new Map() });
  }
  const past = pastOf(compared, commit.value);
  return past.ok ? readPast(past.value, today, reading) : past;
}
