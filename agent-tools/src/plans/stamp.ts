/**
 * A plan's text with its ids and its version put in.
 *
 * @packageDocumentation
 */

import { marksOfFile, type FileMarks } from '@oaknational/graph-ingest/front-matter';

import { markIn, newId, versionOf, type Mint } from './uuid-v7.js';

const NEW_ID = /^( *(?:- )?id: )new *$/gmu;
const VERSION = /^version:(.*)$/mu;
const ID = /^id:(.*)$/mu;
/** A job card is another card once its text is another, so its id is its version. */
const IS_CARD = /^type: *JobCard *$/mu;

/** An agreement to a strategic plan is to its state too, which the mark of its whole text covers. */
const IS_STRATEGIC = /^type: *StrategicPlan *$/mu;

const AGREEMENT = 'agreed:';
const AGREED_VERSION = /^( +version: )(\S+) *$/u;

/** Put another version in the place of the one that an agreement in this front matter is to. */
export function withAgreedVersion(head: string, change: (version: string) => string): string {
  let isInside = false;
  return head
    .split('\n')
    .map((line) => {
      isInside = line.trimEnd() === AGREEMENT || (isInside && /^[ -]/u.test(line));
      const [, before, version] = (isInside ? AGREED_VERSION.exec(line) : undefined) ?? [];
      return before === undefined || version === undefined ? line : before + change(version);
    })
    .join('\n');
}

/** The front matter of a file with its opening mark, and the rest. */
function splitAt(text: string): readonly [string, string] {
  const end = text.indexOf('\n---', 3);
  return end === -1 ? [text, ''] : [text.slice(0, end), text.slice(end)];
}

function withVersion(head: string, version: string): string {
  const line = `version: ${version}`;
  const versioned = VERSION.test(head)
    ? head.replace(VERSION, line)
    : head.replace(ID, (id) => `${id}\n${line}`);
  return IS_CARD.test(head) ? versioned.replace(ID, `id: ${version}`) : versioned;
}

/**
 * Put an id in the place of each `id: new`, and the version of what is agreed in the place of
 * `version: new` in an agreement, and give the text a new version where the one that it
 * has is not of this text. A text that has its version comes back as it was, and so does one that
 * has no front matter.
 */
export function stamp(text: string, mint: Mint): string {
  const [typed, page] = splitAt(text);
  const head = typed.replaceAll(NEW_ID, (_line, before: string) => `${before}${newId(mint)}`);
  const marks = marksOfFile(head + page);
  if (marks === undefined) {
    return text;
  }
  return withMarks(head, marks, mint) + page;
}

/** Whether the version is of this text, and is the id too where the text is a job card. */
function hasVersion(head: string, mark: string): boolean {
  const version = VERSION.exec(head)?.[1]?.trim() ?? '';
  const isCard = IS_CARD.test(head);
  return markIn(version) === mark && (!isCard || ID.exec(head)?.[1]?.trim() === version);
}

function withMarks(typed: string, { content, substance }: FileMarks, mint: Mint): string {
  const agreedMark = IS_STRATEGIC.test(typed) ? content : substance[0];
  // An agreement that has a version already is his, and is left alone.
  const head = withAgreedVersion(typed, (version) =>
    version === 'new' ? versionOf(agreedMark, mint) : version,
  );
  return hasVersion(head, content) ? head : withVersion(head, versionOf(content, mint));
}
