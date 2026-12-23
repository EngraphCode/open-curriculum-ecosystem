/**
 * From a plan file's text to its front matter, checked, and its page's facts.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { readPageFacts, type PageFacts } from './page-facts.js';
import { readFields } from './read-fields.js';
import type { FrontMatterMap, PlanFault } from './types.js';

export interface PlanFileParts {
  readonly frontMatter: FrontMatterMap;
  readonly page: PageFacts;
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
  // The page starts on the line after the closing mark, and lines are counted from 1.
  const page = readPageFacts(lines.slice(end + 1).join('\n'), headings, end + 2);
  if (!fields.ok || !page.ok) {
    return err([...(fields.ok ? [] : fields.error), ...(page.ok ? [] : page.error)]);
  }
  return ok({ frontMatter: fields.value, page: page.value });
}
