/**
 * The form of a local review on a pull request: the comment the merge tool
 * posts for a reviewer that ran off GitHub
 * (`merge-bot pull-request local-review`), and the grammar the reading holds such a comment to
 * (`local-reviews.ts`). One definition, so what the verb writes and what the
 * verdict reads cannot drift apart.
 *
 * The comment is a fixed head, then the reviewer's report whole:
 *
 * ```text
 * **Local review (agent comment)**
 *
 * **Reviewer:** `code-expert`
 * **Reviewed commit:** `<the full sha>`
 *
 * <the report, as the reviewer wrote it>
 * ```
 *
 * The commit line is the completion comment's label
 * (`completion-reports.ts`), so the one reading of a named commit serves
 * both. The report ends with its one verdict line, in the form the
 * estate's code reviewer returns (`**Verdict**: APPROVED`), from the closed
 * set {@link REVIEW_VERDICTS} ({@link verdictOf} is the grammar, for the
 * verb that posts a report and the reading alike).
 *
 * What a program can check is that such a report, for a named commit,
 * exists on the pull request unaltered and was posted by the tool's own
 * account. It cannot check that a reviewer ran, or what it read.
 *
 * @packageDocumentation
 */

import { escapeRegExp } from '../core/escape-reg-exp.js';
import { REVIEWED_COMMIT_LABEL } from './completion-reports.js';

/** The comment's first line, exactly. */
export const LOCAL_REVIEW_HEAD = '**Local review (agent comment)**';

/** Whether a body opens as a local review: its first line is the head, exactly. */
export function opensAsLocalReview(body: string): boolean {
  return body.split('\n')[0] === LOCAL_REVIEW_HEAD;
}

/**
 * The closed set of a reviewer's verdicts, as the estate's code reviewer
 * states them. Only {@link BLOCKING_VERDICT} holds a merge.
 */
export const REVIEW_VERDICTS = [
  'APPROVED',
  'APPROVED WITH SUGGESTIONS',
  'CHANGES REQUESTED',
] as const;

/** A verdict from the closed set. */
export type ReviewVerdict = (typeof REVIEW_VERDICTS)[number];

/** The verdict that blocks the merge until a later review of the head by the same reviewer. */
export const BLOCKING_VERDICT: ReviewVerdict = 'CHANGES REQUESTED';

const VERDICT_SET: ReadonlySet<string> = new Set(REVIEW_VERDICTS);

function isReviewVerdict(value: string): value is ReviewVerdict {
  return VERDICT_SET.has(value);
}

/** The verdict line's opening, from column zero; the value follows it exactly. */
const VERDICT_OPENING = '**Verdict**: ';

/**
 * What a report may not contain, each refused by name: a carriage return
 * (a CRLF report, or a line that ends in one), the Unicode line and
 * paragraph separators, the zero-width characters, and an HTML comment
 * opener. Each can hide a line from a reader of the rendered comment, or
 * make two readers see different lines.
 */
const FORBIDDEN = [
  { text: '\r', refusal: 'contains a carriage return' },
  { text: '\u2028', refusal: 'contains a line separator (U+2028)' },
  { text: '\u2029', refusal: 'contains a paragraph separator (U+2029)' },
  { text: '\u200B', refusal: 'contains a zero-width character (U+200B)' },
  { text: '\u200C', refusal: 'contains a zero-width character (U+200C)' },
  { text: '\u200D', refusal: 'contains a zero-width character (U+200D)' },
  { text: '\u2060', refusal: 'contains a zero-width character (U+2060)' },
  { text: '\uFEFF', refusal: 'contains a zero-width character (U+FEFF)' },
  { text: '<!--', refusal: 'contains an HTML comment opener (<!--)' },
] as const;

/** Why a report names no one verdict from the closed set. */
export type VerdictRefusal =
  | (typeof FORBIDDEN)[number]['refusal']
  | 'does not end with its verdict line'
  | 'states a verdict outside the closed set'
  | 'states a second verdict line';

/** A line other than the verdict line that also states a verdict: the word, then a member of the set. */
function statesAVerdict(line: string): boolean {
  const word = /verdict/iu.exec(line);
  const after = word === null ? '' : line.slice(word.index + word[0].length);
  return word !== null && REVIEW_VERDICTS.some((verdict) => after.includes(verdict));
}

/**
 * The one verdict a report states. The verdict line is the report's last
 * non-blank line, `**Verdict**: ` from column zero and then exactly one of
 * {@link REVIEW_VERDICTS}, nothing after it (so `APPROVED WITH SUGGESTIONS`
 * is never read as `APPROVED`). Refused by name, in this order: a report
 * that contains a character or opener {@link FORBIDDEN} names; one whose
 * last non-blank line is not in the verdict line's form; one whose verdict
 * line gives a value outside the set; and one with any other line holding
 * the word "verdict" (in any case) followed on that line by a member of the
 * set, which is a second verdict, whatever its markup.
 *
 * @param report - The reviewer's report.
 */
export function verdictOf(
  report: string,
): { readonly verdict: ReviewVerdict } | { readonly refused: VerdictRefusal } {
  const forbidden = FORBIDDEN.find(({ text }) => report.includes(text));
  if (forbidden !== undefined) {
    return { refused: forbidden.refusal };
  }
  const lines = report.split('\n');
  const last = lines.findLastIndex((line) => line.trim() !== '');
  const line = lines[last] ?? '';
  if (!line.startsWith(VERDICT_OPENING)) {
    return { refused: 'does not end with its verdict line' };
  }
  const value = line.slice(VERDICT_OPENING.length);
  if (!isReviewVerdict(value)) {
    return { refused: 'states a verdict outside the closed set' };
  }
  return lines.some((other, index) => index !== last && statesAVerdict(other))
    ? { refused: 'states a second verdict line' }
    : { verdict: value };
}

/**
 * A reviewer's name: a lowercase slug, as the estate names its reviewers
 * (`code-expert`). It is posted on the pull request, so nothing outside the
 * slug grammar passes: no `@`, no space, no markdown, no line break.
 */
const REVIEWER_NAME = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u;

/** Whether a name is a reviewer's name the comment may carry. */
export function isReviewerName(name: string): boolean {
  return REVIEWER_NAME.test(name);
}

/** The label of the head's reviewer line. */
const REVIEWER_LABEL = '**Reviewer:**';

/** A full commit name, as git prints a SHA-1 object name: forty lowercase hex digits. */
const FULL_COMMIT = /^[0-9a-f]{40}$/u;

/** Whether a value is a full commit name the head may state. */
export function isFullCommit(value: string): boolean {
  return FULL_COMMIT.test(value);
}

/** The reviewer line for a name. */
export function reviewerLine(reviewer: string): string {
  return `${REVIEWER_LABEL} \`${reviewer}\``;
}

/** The commit line for a full sha: the completion comment's label. */
export function reviewedCommitLine(commit: string): string {
  return `${REVIEWED_COMMIT_LABEL} \`${commit}\``;
}

/** A head line's pattern: the label, a space, one inline-code value, and nothing else. */
function headLine(label: string): RegExp {
  return new RegExp(`^${escapeRegExp(label)} \`([^\`]*)\`$`, 'u');
}

const REVIEWER_LINE = headLine(REVIEWER_LABEL);
const REVIEWED_COMMIT_LINE = headLine(REVIEWED_COMMIT_LABEL);

/** The reviewer a line names, when it is exactly a reviewer line with a slug in it. */
export function reviewerNamedBy(line: string | undefined): string | undefined {
  const value = REVIEWER_LINE.exec(line ?? '')?.[1];
  return value !== undefined && isReviewerName(value) ? value : undefined;
}

/** The commit a line names, when it is exactly a commit line with a full sha in it. */
export function commitNamedBy(line: string | undefined): string | undefined {
  const value = REVIEWED_COMMIT_LINE.exec(line ?? '')?.[1];
  return value !== undefined && isFullCommit(value) ? value : undefined;
}

/** What a local review comment carries. */
export interface LocalReviewContent {
  readonly reviewer: string;
  /** The full sha of the commit the reviewer read, as the poster names it. */
  readonly commit: string;
  /** The reviewer's report, whole. */
  readonly report: string;
}

/** The comment's body: the fixed head, then the report whole. */
export function localReviewBody(content: LocalReviewContent): string {
  return [
    LOCAL_REVIEW_HEAD,
    '',
    reviewerLine(content.reviewer),
    reviewedCommitLine(content.commit),
    '',
    content.report,
  ].join('\n');
}
