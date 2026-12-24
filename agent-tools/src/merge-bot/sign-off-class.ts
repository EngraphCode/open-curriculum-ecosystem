/**
 * What a pull request's description says of its sign-off class
 * (`docs/engineering/production-change-sign-off.md`): the class, and the link
 * to the record of the owner's go-ahead. Pure: text in, reading out.
 *
 * The forms read are those the descriptions already use. What a reader of the
 * rendered page does not see as the author's own statement is left out: a
 * hidden comment, a code block, a quotation.
 */

/** The four classes, lowest first. */
const SIGN_OFF_CLASSES = ['A', 'B', 'C', 'D'] as const;
export type SignOffClass = (typeof SIGN_OFF_CLASSES)[number];

/** The pull request a go-ahead must be for. */
export interface GoAheadTarget {
  readonly owner: string;
  readonly repoName: string;
  readonly prNumber: number;
}

const HIDDEN_COMMENT = /<!--[\s\S]*?(?:-->|$)/gu;
const FENCE = /^\s*(?:```|~~~)/u;
const LINE_MARKER = /^\s*(?:[-+*]|\d+\.|#{1,6})\s+/u;

/** The class stated at the start of a sentence, and what follows the letter. */
const STATEMENT = /(?:^|[.!?]\s+)[Ss]ign-?off:?\s+[Cc]lass:?\s+([A-D])\b(.*)/u;
/** A line that is only the words, as a heading is: the class is on the next line. */
const HEADING = /^sign-?off(?:\s+class)?:?$/iu;
const CLASS_UNDER_HEADING = /^[Cc]lass:?\s+([A-D])\b(.*)/u;
const LETTER_UNDER_HEADING = /^([A-D])(\s*(?:[.,:;(–—-].*)?)$/u;
/** Another class offered straight after the letter: a choice, not a statement. */
const ANOTHER_CLASS = /^\s*(?:,\s*or\b|[,/–-]|or\b|and\b|to\b)\s*(?:class\s+)?[A-D]\b/u;

const GO_AHEAD = /^(?:the\s+)?(?:repository\s+)?(?:owner['’]s\s+)?go-ahead:\s*(\S.*)$/iu;
const LINK_OPENING = /^(?:\[[^\]]*\]\(|<)/u;
const CONVERSATION_LINK =
  /^https:\/\/github\.com\/([^/\s]+)\/([^/\s]+)\/(?:pull|issues)\/(\d+)#(?:issuecomment-|pullrequestreview-|discussion_r)\d+/u;

/** The description's own lines, without list, heading and bold marks, blank lines dropped. */
function statementLines(description: string): readonly string[] {
  const lines: string[] = [];
  let fenced = false;
  for (const raw of description.replaceAll(HIDDEN_COMMENT, '').split(/\r?\n/u)) {
    if (FENCE.test(raw)) {
      fenced = !fenced;
      continue;
    }
    const line = raw.replace(LINE_MARKER, '').replaceAll('*', '').trim();
    if (!fenced && line !== '') {
      lines.push(line);
    }
  }
  return lines;
}

/** The class a match states, or undefined when it leaves a choice open. */
function classOf(match: RegExpExecArray | null): SignOffClass | undefined {
  return match === null || ANOTHER_CLASS.test(match[2] ?? '')
    ? undefined
    : SIGN_OFF_CLASSES.find((name) => name === match[1]);
}

function classUnderHeading(line: string): SignOffClass | undefined {
  return classOf(CLASS_UNDER_HEADING.exec(line) ?? LETTER_UNDER_HEADING.exec(line));
}

/**
 * The sign-off class the description states, or undefined when it states
 * none. Where it states several, the highest: a change in more than one class
 * takes the highest.
 */
export function statedSignOffClass(description: string): SignOffClass | undefined {
  const lines = statementLines(description);
  const stated = new Set(
    lines.map((line, index) =>
      HEADING.test(line)
        ? classUnderHeading(lines[index + 1] ?? '')
        : classOf(STATEMENT.exec(line)),
    ),
  );
  return SIGN_OFF_CLASSES.findLast((name) => stated.has(name));
}

/** The link that opens a go-ahead line's text, when it is to this pull request's conversation. */
function conversationLink(text: string, target: GoAheadTarget): string | undefined {
  const match = CONVERSATION_LINK.exec(text.replace(LINK_OPENING, ''));
  if (match === null) {
    return undefined;
  }
  const [link, owner, repoName, prNumber] = match;
  const linked = `${owner}/${repoName}#${prNumber}`.toLowerCase();
  const wanted = `${target.owner}/${target.repoName}#${String(target.prNumber)}`.toLowerCase();
  return linked === wanted ? link : undefined;
}

/**
 * The link on the description's line "Owner's go-ahead: <link>", when it is to
 * a comment or a review on this pull request; undefined otherwise. The link
 * stands straight after the colon, so that a line saying the go-ahead is
 * awaited, with a link to the question, is not read as one given.
 */
export function goAheadLink(description: string, target: GoAheadTarget): string | undefined {
  return statementLines(description)
    .map((line) => conversationLink(GO_AHEAD.exec(line)?.[1] ?? '', target))
    .find((link) => link !== undefined);
}
