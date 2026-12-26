/**
 * The bell of the Claude Code statusline: how many things wait for the human engineer.
 *
 * @remarks
 * A program outside the statusline counts them and writes `owner-jobs.md`, which
 * git ignores, whole, in one of two forms: the first line, a blank line, `link`,
 * `checked`, `tried` and `waiting`; or, where no check has ever worked, `link` and
 * `tried` alone. The values here are made up:
 *
 * ```text
 * <!-- Written by a program. Do not edit: the next run writes it again. -->
 *
 * link: https://example.com/list
 * checked: 2026-03-04T11:59:00Z
 * tried: 2026-03-04T11:59:00Z
 * waiting: 3
 * ```
 *
 * `checked` is the last check that worked, and `tried` the last one made. Pure: the
 * adapter reads the file and the clock.
 *
 * @packageDocumentation
 */

import { BOLD, DIM, RESET, YELLOW } from './statusline-ansi.js';
import { formatCountdown } from './statusline-countdown.js';

/** The attention bell (U+1F514); ASCII fallback `[!]` if a font regresses. */
const ATTENTION_BELL = '\u{1F514}';

/** A time older than this is old. */
const OLD_AFTER_SECONDS = 3600;

const FIRST_LINE = '<!-- Written by a program. Do not edit: the next run writes it again. -->';

/**
 * The link line, matched against one line at a time (linear-time by
 * construction: no multiline scan, and every adjacent pattern pair is disjoint,
 * so the engine never backtracks). https only, and the value is confined to
 * URL-safe characters (RFC 3986 unreserved + reserved + percent) — it lands
 * inside a terminal OSC 8 escape, so ESC/BEL/C0/C1 controls (or anything else
 * outside the allowlist) reject the line rather than reaching the terminal.
 */
const LINK_LINE = /^link:\s*(https:\/\/[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]+)$/;

/** OSC 8 hyperlink delimiters (open carries the URL; close is empty). */
const OSC8_CLOSE = '\x1b]8;;\x1b\\';

/** What the bell shows. Where nothing waits, there is none of these. */
export type OwnerAttention =
  /** How many things wait, checked within the hour. */
  | { readonly kind: 'number'; readonly waiting: number; readonly link: string }
  /** The last number known, and how old it is: nothing has tried to check it for an hour. */
  | {
      readonly kind: 'last-number';
      readonly waiting: number;
      readonly ageSeconds: number;
      readonly link: string;
    }
  /** It cannot be told how many wait. There is a link where the file is in its form. */
  | { readonly kind: 'unknown'; readonly link: string | undefined };

/** The mark of a file that is not there, or not in its form. */
export const UNKNOWN_WITHOUT_LINK: OwnerAttention = { kind: 'unknown', link: undefined };

/** What the file says, its times in seconds since the epoch. */
interface OwnerJobsFile {
  readonly link: string;
  readonly tried: number;
  /** What the last check that worked gave; undefined where none ever has. */
  readonly seen: { readonly checked: number; readonly waiting: number } | undefined;
}

/**
 * What the bell shows for the file's text at a time.
 *
 * @param text - The file's whole text; undefined where it could not be read.
 * @param now - The time to judge the file's own times by, to the second.
 * @returns What to show; undefined where nothing waits.
 */
export function readOwnerAttention(
  text: string | undefined,
  now: Date,
): OwnerAttention | undefined {
  const file = text === undefined ? undefined : parseOwnerJobsFile(text);
  return file === undefined
    ? UNKNOWN_WITHOUT_LINK
    : attentionOf(file, Math.floor(now.getTime() / 1000));
}

function attentionOf(
  { link, tried, seen }: OwnerJobsFile,
  now: number,
): OwnerAttention | undefined {
  const isToCome = tried > now || (seen !== undefined && seen.checked > now);
  if (seen === undefined || isToCome) {
    return { kind: 'unknown', link };
  }
  const { waiting } = seen;
  const ageSeconds = now - seen.checked;
  if (ageSeconds <= OLD_AFTER_SECONDS) {
    return waiting === 0 ? undefined : { kind: 'number', waiting, link };
  }
  return now - tried <= OLD_AFTER_SECONDS
    ? { kind: 'unknown', link }
    : { kind: 'last-number', waiting, ageSeconds, link };
}

/** Paint the bell: loud for a number, dim for an old one, and `?` where it cannot be told. */
export function formatOwnerAttention(attention: OwnerAttention | undefined): string | undefined {
  if (attention === undefined) {
    return undefined;
  }
  const painted = paint(attention);
  return attention.link === undefined
    ? painted
    : `\x1b]8;;${attention.link}\x1b\\${painted}${OSC8_CLOSE}`;
}

function paint(attention: OwnerAttention): string {
  if (attention.kind === 'unknown') {
    return `${YELLOW}${ATTENTION_BELL}?${RESET}`;
  }
  const number = `${ATTENTION_BELL}${String(attention.waiting)}`;
  // Colour before bold: YELLOW's leading `0;` resets what stands before it.
  return attention.kind === 'number'
    ? `${YELLOW}${BOLD}${number}${RESET}`
    : `${DIM}${number} (${formatCountdown(attention.ageSeconds)})${RESET}`;
}

/** Read the file; undefined where it is not whole and in one of its two forms. */
function parseOwnerJobsFile(text: string): OwnerJobsFile | undefined {
  const link = LINK_LINE.exec(text.split('\n')[2] ?? '')?.[1];
  if (link === undefined || !text.startsWith(`${FIRST_LINE}\n\n`) || !text.endsWith('\n')) {
    return undefined;
  }
  const fields = text.split('\n').slice(3, -1);
  return fields.length === 1 ? neverChecked(link, fields) : checkedBefore(link, fields);
}

function neverChecked(link: string, [triedLine]: readonly string[]): OwnerJobsFile | undefined {
  const tried = timeIn('tried', triedLine);
  return tried === undefined ? undefined : { link, tried, seen: undefined };
}

function checkedBefore(link: string, fields: readonly string[]): OwnerJobsFile | undefined {
  const [checkedLine, triedLine, waitingLine = '', ...more] = fields;
  const checked = timeIn('checked', checkedLine);
  const tried = timeIn('tried', triedLine);
  const waiting = /^waiting: (\d+)$/.exec(waitingLine)?.[1];
  if (checked === undefined || tried === undefined || waiting === undefined || more.length > 0) {
    return undefined;
  }
  return { link, tried, seen: { checked, waiting: Number(waiting) } };
}

/** The time in a line `<name>: 2026-03-04T11:59:00Z`, in seconds; undefined for any other line. */
function timeIn(name: string, line: string | undefined): number | undefined {
  const prefix = `${name}: `;
  const written = line?.startsWith(prefix) === true ? line.slice(prefix.length) : '';
  const milliseconds = Date.parse(written);
  // Written again, a day that is not in the calendar, or another form of time, is not the same.
  return !Number.isNaN(milliseconds) &&
    new Date(milliseconds).toISOString().replace('.000Z', 'Z') === written
    ? milliseconds / 1000
    : undefined;
}
