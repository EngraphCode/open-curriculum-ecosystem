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
 * both. The report carries one verdict line in the form the estate's
 * code reviewer returns (`**Verdict**: APPROVED`), from the closed set
 * {@link REVIEW_VERDICTS}.
 *
 * What a program can check is that such a report, for a named commit,
 * exists on the pull request unaltered and was posted by the tool's own
 * account. It cannot check that a reviewer ran, or what it read.
 *
 * @packageDocumentation
 */

/** The comment's first line, exactly. */
export const LOCAL_REVIEW_HEAD = '**Local review (agent comment)**';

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

/** The verdict that blocks the merge while its review binds the head. */
export const BLOCKING_VERDICT: ReviewVerdict = 'CHANGES REQUESTED';

const VERDICT_SET: ReadonlySet<string> = new Set(REVIEW_VERDICTS);

function isReviewVerdict(value: string): value is ReviewVerdict {
  return VERDICT_SET.has(value);
}

/** A line that states a verdict, whatever value it gives. */
const VERDICT_LINE = /^\s*\*\*Verdict\*\*:(.*)$/u;

/** Why a report names no one verdict from the closed set. */
export type VerdictRefusal =
  | 'states no verdict line'
  | 'states more than one verdict line'
  | 'states a verdict outside the closed set';

/**
 * The one verdict a report states. A report with no verdict line, or with
 * several, names none; so does a line whose value is not exactly one of
 * {@link REVIEW_VERDICTS} (case and surrounding spaces as written, so
 * `APPROVED WITH SUGGESTIONS` is never read as `APPROVED`).
 *
 * @param report - The reviewer's report.
 */
export function verdictOf(
  report: string,
): { readonly verdict: ReviewVerdict } | { readonly refused: VerdictRefusal } {
  const values = report.split('\n').flatMap((line) => {
    const match = VERDICT_LINE.exec(line);
    return match?.[1] === undefined ? [] : [match[1].trim()];
  });
  const [value, ...more] = values;
  if (value === undefined) {
    return { refused: 'states no verdict line' };
  }
  if (more.length > 0) {
    return { refused: 'states more than one verdict line' };
  }
  return isReviewVerdict(value)
    ? { verdict: value }
    : { refused: 'states a verdict outside the closed set' };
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

/** The reviewer line for a name. */
export function reviewerLine(reviewer: string): string {
  return `**Reviewer:** \`${reviewer}\``;
}

/** The commit line for a full sha: the completion comment's label. */
export function reviewedCommitLine(commit: string): string {
  return `**Reviewed commit:** \`${commit}\``;
}

/** What a local review comment carries. */
export interface LocalReviewContent {
  readonly reviewer: string;
  /** The full sha of the commit the reviewer read. */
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
