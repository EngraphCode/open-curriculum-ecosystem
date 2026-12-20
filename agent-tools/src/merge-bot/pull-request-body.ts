import { readFile } from 'node:fs/promises';

import { err, ok, type Result } from '@oaknational/result';

import { LOCAL_REVIEW_HEAD } from '../pr-watch/local-review-format.js';
import { printable } from '../pr-watch/printable.js';

/**
 * The file a `merge-bot pull-request` verb sends, read whole, and what
 * refuses it before the mint. The file is sent verbatim, so an empty one
 * would post nothing. A comment or a close reason that opens with the local
 * review head would be read as a local review (`pr-watch/local-reviews.ts`)
 * without the checks the `local-review` verb makes, so the verb that posts
 * one is named instead. The head is looked for as the first non-blank line,
 * after any byte-order mark, trimmed: a looser form than the reader's.
 */

/** The file a verb sends: the flag that named it, and its path. */
export interface BodyFile {
  readonly flag: string;
  readonly path: string;
}

/**
 * Read the file a request sends, whole; a failure names the path.
 *
 * @param path - The file's path.
 * @param readFileImpl - The reader; defaults to the filesystem.
 */
export async function readBody(
  path: string,
  readFileImpl: ((path: string) => Promise<string>) | undefined,
): Promise<Result<string, Error>> {
  const read = readFileImpl ?? ((file: string) => readFile(file, 'utf8'));
  try {
    return ok(await read(path));
  } catch (error) {
    return err(
      new Error(
        `cannot read ${printable(path)}: ${error instanceof Error ? error.message : String(error)}`,
        { cause: error },
      ),
    );
  }
}

/**
 * Why a body cannot be sent as it stands, or undefined when it can.
 *
 * @param file - The flag and path that named the body.
 * @param body - The body as read.
 * @param conversationComment - Whether the body lands as a conversation
 *   comment (`comment`, `close`), where the local review head is read.
 */
export function bodyRefusal(
  file: BodyFile,
  body: string,
  conversationComment: boolean,
): string | undefined {
  const named = `${file.flag} ${printable(file.path)}`;
  if (body.trim() === '') {
    return `${named} is empty; the file is sent verbatim, so nothing would be posted`;
  }
  return conversationComment && opensAsLocalReviewLoosely(body)
    ? `${named} opens with the local review head; a local review is posted with merge-bot pull-request local-review, which checks the report and states the commit reviewed`
    : undefined;
}

/**
 * Whether a body opens with the local review head on a form looser than
 * the reader's own (`opensAsLocalReview`): a leading byte-order mark and
 * blank lines dropped, and the first line trimmed. A body that differs from
 * the head only so is refused, so the refusal never rests on the exact
 * bytes the reader happens to compare.
 */
function opensAsLocalReviewLoosely(body: string): boolean {
  const first = body
    .replace(/^\uFEFF/u, '')
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line !== '');
  return first === LOCAL_REVIEW_HEAD;
}
