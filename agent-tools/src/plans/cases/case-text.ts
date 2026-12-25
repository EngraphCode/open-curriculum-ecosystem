/**
 * What a case does to the text of one file.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { stamp, withAgreedVersion } from '../stamp.js';

const ID_LINE = /^ *(?:- )?id: (\S+)$/gmu;
/** The ids of a copy differ from those of its file in their first eight digits. */
const COPY_DIGITS = 8;

/** A copy of a plan in which each id that the plan gives is another, wherever it stands. */
export function copyOf(text: string, count: number): string {
  const own = new Set([...text.matchAll(ID_LINE)].map(([, id = '']) => id));
  const other = (id: string): string => (0xb0000000 + count).toString(16) + id.slice(COPY_DIGITS);
  return [...own].reduce((copy, id) => copy.replaceAll(id, other(id)), text);
}

export function retitled(text: string, title: string | undefined): string {
  return title === undefined
    ? text
    : text.replace(/^title: .*$/mu, `title: ${title}`).replace(/^# .*$/mu, `# ${title}`);
}

export function replaceOnce(text: string, from: string, to: string): Result<string, string> {
  const parts = text.split(from);
  return parts.length === 2
    ? ok(parts.join(to))
    : err(`has ${JSON.stringify(from)} ${String(parts.length - 1)} times, and not once`);
}

/** A mint that gives the same each time, so that a case is the same in every run. */
export const MINT = {
  now: 0x1a2b0000000 * 16,
  digits: (count: number): string => '0'.repeat(count),
};

/** The text with its agreement open, for the stamp to fill. */
const agreedNow = (text: string): string => withAgreedVersion(text, () => 'new');

/** The text with its agreement made to it as it stands, and stamped. */
export const agreedAsItStands = (text: string): string => stamp(agreedNow(text), MINT);

const VERSION_LINE = /^version: .*$/mu;
const OWN_ID = /^id: .*$/mu;

/** A text with one of its lines as another text has it. */
const withLineOf = (text: string, other: string, line: RegExp): string =>
  text.replace(line, line.exec(other)?.[0] ?? '');

/** Stamp a changed file, and let its agreement be to the text as it now is. */
export function stamped(
  file: string,
  text: string,
  base: string | undefined,
  kept: ReadonlySet<string>,
): string {
  if (text === base) {
    return text;
  }
  const agreed = kept.has(`agreement of ${file}`) ? text : agreedNow(text);
  const fresh = stamp(agreed, MINT);
  const versioned = kept.has(`version of ${file}`) ? withLineOf(fresh, text, VERSION_LINE) : fresh;
  return kept.has(`card id of ${file}`) ? withLineOf(versioned, text, OWN_ID) : versioned;
}
