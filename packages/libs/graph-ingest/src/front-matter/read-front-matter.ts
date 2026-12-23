/**
 * From a plan file's text to its front matter, checked, and the page after it.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { readFields } from './read-fields.js';
import type { FrontMatterMap, PlanFault } from './types.js';

export interface PlanFileParts {
  readonly frontMatter: FrontMatterMap;
  /** What stands after the front matter, with every line ended by one newline character. */
  readonly page: string;
}

const MARK = '---';

/**
 * Read a file that opens with front matter. Line endings are made one kind
 * first, so that one text gives the same facts however it was saved.
 *
 * @param text - the whole text of the file
 * @param headings - every heading a page may have, none of which is a field
 */
export function readFrontMatter(
  text: string,
  headings: readonly string[],
): Result<PlanFileParts, readonly PlanFault[]> {
  const lines = text.replaceAll(/\r\n?/gu, '\n').split('\n');
  if (lines[0]?.trimEnd() !== MARK) {
    const message = `The first line must be ${MARK}, with nothing before it, not even a byte order mark.`;
    return err([{ name: 'no-front-matter', message }]);
  }
  const end = lines.findIndex((line, index) => index > 0 && line.trimEnd() === MARK);
  if (end === -1) {
    const message = `The front matter has no closing ${MARK} line.`;
    return err([{ name: 'bad-front-matter', message }]);
  }
  const fields = readFields(lines.slice(1, end).join('\n'), headings);
  if (!fields.ok) {
    return fields;
  }
  return ok({ frontMatter: fields.value, page: lines.slice(end + 1).join('\n') });
}
