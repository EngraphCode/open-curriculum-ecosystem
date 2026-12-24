/**
 * What a pull request's description says of its sign-off class
 * (`docs/engineering/production-change-sign-off.md`): the class, and the link
 * to the record of the owner's go-ahead. Pure: text in, reading out.
 *
 * What a reader of the rendered page does not see as the author's own
 * statement is left out: a code block, a quotation, a list item not ticked, a
 * hidden comment.
 */

/** The four classes, lowest first. */
const SIGN_OFF_CLASSES = ['A', 'B', 'C', 'D'] as const;
export type SignOffClass = (typeof SIGN_OFF_CLASSES)[number];

/**
 * The reading: one class stated; none, or a choice left open; class A or B
 * with another, higher class named beside it; or a class whose reason is still
 * the pull request template's placeholder.
 */
export type SignOffStatement =
  | { readonly kind: 'stated'; readonly name: SignOffClass }
  | { readonly kind: 'none' }
  | { readonly kind: 'unclear'; readonly name: SignOffClass; readonly other: string }
  | { readonly kind: 'no-reason'; readonly name: SignOffClass };

/** The pull request a go-ahead must be for. */
export interface GoAheadTarget {
  readonly owner: string;
  readonly repoName: string;
  readonly prNumber: number;
}

/** Code, in which `<!--` opens no comment. */
const CODE = /```[\s\S]*?(?:```|$)|`[^`\n]*`/gu;
const HIDDEN_COMMENT = /<!--[\s\S]*?(?:-->|$)/gu;
const FENCE = /^\s*(`{3,}(?!.*`)|~{3,})/u;
const QUOTED_OR_UNTICKED = /^\s*(?:>|[-+*]\s+\[ \])/u;
const LIST_MARK = /^(?:[-+*]|\d+[.)]|\[x\])\s+/iu;
const HEADING_MARK = /^#{1,6}\s+/u;
const WORDS = /sign[\s\u2010\u2011-]?off/giu;
const WORDS_ALONE = /^sign-off(?:\s+class)?:?$/iu;

/** A statement opens a line or a sentence; the space before the letter is captured. */
const STATEMENT = /(?:^(?:# )?|[.!?]\s+)sign-off:?\s+class:?(\s+)(?:class:?\s+)?(?=[A-D]\b)/gimu;
/** On a line below the words the letter ends its line or stands before a mark: "A reviewer read it" is no class. */
const LETTER_ALONE = /^.[ \t]*(?:[.,:;(–—\n-]|$)/u;
/** Another class offered straight after the letter: a choice left open. */
const ANOTHER_CLASS = /^\s*(?:,\s*or\b|[,/–—-]|or\b|and\b|to\b)\s*(?:class\s+)?([B-D])\b/iu;
const PLACEHOLDER = /^,?\s*because REASON\b/u;
const HIGHER_CLASS = /\b(?:[CD]|[Cc]lass:?\s+[cd])\b/u;

const GO_AHEAD = /^(?:the\s+)?(?:repository\s+)?(?:owner['’]s\s+)?go-ahead:\s*(\S+)$/iu;
const CONVERSATION_LINK =
  /^<?(https:\/\/github\.com\/([^/\s]+)\/([^/\s]+)\/(?:pull|issues)\/(\d+)#(?:issuecomment-|pullrequestreview-|discussion_r)\d+)>?\.?$/iu;

/** One line without list, bold and code marks. A heading, and a line that is only the words, opens with "# ". */
function plainLine(raw: string): string {
  let line = raw.trim();
  while (LIST_MARK.test(line)) {
    line = line.replace(LIST_MARK, '');
  }
  const heading = HEADING_MARK.test(line);
  line = line
    .replace(HEADING_MARK, '')
    .replaceAll(/[*`]/gu, '')
    .replaceAll(WORDS, 'sign-off')
    .trim();
  return heading || WORDS_ALONE.test(line) ? `# ${line}` : line;
}

/** The author's own lines; what is not the author's statement leaves a blank one. */
function authorsLines(description: string): readonly string[] {
  const shown = description
    .replaceAll(CODE, (code) => code.replaceAll('<!--', ''))
    .replaceAll(HIDDEN_COMMENT, '');
  let fence: string | undefined;
  return shown.split(/\r?\n/u).map((raw) => {
    const mark = FENCE.exec(raw)?.[1];
    if (fence !== undefined) {
      fence = mark?.startsWith(fence) === true ? undefined : fence;
      return '';
    }
    fence = mark;
    return mark !== undefined || QUOTED_OR_UNTICKED.test(raw) ? '' : plainLine(raw);
  });
}

/** The stretches a statement speaks for: a section headed by the words is one, and elsewhere each paragraph. */
function passages(description: string): readonly string[] {
  return authorsLines(description)
    .join('\n')
    .split(/^(?=# )/mu)
    .flatMap((section) =>
      /^# .*sign-off\b/iu.test(section) ? [section] : section.split(/\n{2,}/u),
    );
}

/** Each statement: its class, or undefined where none is settled on, and the rest of its passage. */
function statements(passage: string) {
  return [...passage.matchAll(STATEMENT)].map((match) => {
    const text = passage.slice(match.index + match[0].length);
    const letter = text.charAt(0).toUpperCase();
    const rest = text.slice(1);
    const other = ANOTHER_CLASS.exec(rest)?.[1]?.toUpperCase() ?? letter;
    const settled =
      other === letter && (match[1]?.includes('\n') === false || LETTER_ALONE.test(text));
    return { name: SIGN_OFF_CLASSES.find((name) => settled && name === letter), rest };
  });
}

/**
 * The sign-off class the description states. Where it states several, the
 * highest: a change in more than one class takes the highest.
 */
export function readSignOffClass(description: string): SignOffStatement {
  const found = passages(description).flatMap(statements);
  const name = SIGN_OFF_CLASSES.findLast((candidate) =>
    found.some((statement) => statement.name === candidate),
  );
  if (name === undefined) {
    return { kind: 'none' };
  }
  if (found.some(({ rest }) => PLACEHOLDER.test(rest))) {
    return { kind: 'no-reason', name };
  }
  const other = found.map(({ rest }) => HIGHER_CLASS.exec(rest)?.[0].at(-1)).find(Boolean);
  return name === 'C' || name === 'D' || other === undefined
    ? { kind: 'stated', name }
    : { kind: 'unclear', name, other: other.toUpperCase() };
}

/**
 * The link on the description's line "Owner's go-ahead: <link>", when it is to
 * a comment or a review on this pull request; undefined otherwise. The line
 * holds the bare link and nothing else, so that a go-ahead that was only asked
 * for is not read as one given.
 */
export function goAheadLink(description: string, target: GoAheadTarget): string | undefined {
  const wanted = `${target.owner}/${target.repoName}#${String(target.prNumber)}`.toLowerCase();
  for (const line of authorsLines(description)) {
    const text = GO_AHEAD.exec(line)?.[1] ?? '';
    const [, link, owner, repoName, prNumber] = CONVERSATION_LINK.exec(text) ?? [];
    if (`${owner}/${repoName}#${prNumber}`.toLowerCase() === wanted) {
      return link;
    }
  }
  return undefined;
}
