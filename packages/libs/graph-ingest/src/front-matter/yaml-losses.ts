/**
 * What YAML, or the JSON-LD processor after it, would drop or change in a value
 * without a word. Each is said as the end of a sentence that opens with the key.
 *
 * @packageDocumentation
 */

import { isAlias, isNode, isScalar, Lexer, Parser, type Scalar } from 'yaml';

const MARK_LOST =
  'starts with a mark that YAML takes for itself (&, * or !): put the text in quotes, or leave the mark out';
const COMMENT_LOST =
  'would lose what follows "#", which YAML takes for a comment: put the text in quotes, or the comment on a line of its own';
const NOTE_BESIDE = 'has a comment on its line: move the comment to a line of its own';

/** Said of the field before a comment that reads as text, such as `#12`. */
export const HASH_TEXT_LOST =
  'would lose the text that starts with "#" here, which YAML takes for a comment: put the whole value in quotes, or, if it is a comment, give it a line of its own and a space after its "#"';

/** A `#` with text hard against it is more often a number or a name than a comment. */
const HASH_TEXT = /^#[^\s#]/u;
/** What the lexer adds between the pieces of the source, none of it in the source. */
const CONTROLS: ReadonlySet<string> = new Set(['\u0002', '\u0018', '\u001F']);

/** Whether the comment of a value reads as text, and so is found by `hashTextsIn` as well. */
export function isHashText({ comment }: Scalar): boolean {
  return typeof comment === 'string' && HASH_TEXT.test(`#${comment}`);
}

/**
 * Give the place of each comment, wherever it stands, that reads as text. No
 * other piece of YAML starts with `#`: a text cannot, and a block of text starts
 * with its indent.
 */
export function hashTextsIn(yaml: string): readonly number[] {
  const found: number[] = [];
  let offset = 0;
  for (const lexeme of new Lexer().lex(yaml)) {
    if (HASH_TEXT.test(lexeme)) {
      found.push(offset);
    }
    offset += CONTROLS.has(lexeme) ? 0 : lexeme.length;
  }
  return found;
}

/**
 * Give the place of the last mark of YAML, `...` or `---`, that stands at a place or before it. Such
 * a mark ends one set of fields, and what follows it is read as another.
 */
export function markBefore(yaml: string, place: number): number | undefined {
  return [...new Parser().parse(yaml)]
    .flatMap((token) => {
      if (token.type === 'document') {
        return token.start.filter(({ type }) => type === 'doc-start').map(({ offset }) => offset);
      }
      return token.type === 'doc-end' ? [token.offset] : [];
    })
    .findLast((offset) => offset <= place);
}

/**
 * Say what would be lost from a node as it was typed, or give nothing.
 *
 * @param node - a node of the YAML, a key or a value
 * @param yaml - the text that the node was read from
 */
export function lossIn(node: unknown, yaml: string): string | undefined {
  if (isAlias(node)) {
    return MARK_LOST;
  }
  if (isNode(node) && (node.anchor !== undefined || node.tag !== undefined)) {
    return MARK_LOST;
  }
  if (!isScalar(node)) {
    return undefined;
  }
  return hasNoteBeside(node, yaml) ? noteBeside(node) : lossInNumber(node);
}

/**
 * Whether a value without quotes has a comment on its line, where the comment may
 * be the rest of the text. A comment that reads as text is found by `hashTextsIn`.
 */
function hasNoteBeside({ type, comment, range }: Scalar, yaml: string): boolean {
  if (type !== 'PLAIN' || typeof comment !== 'string' || !range) {
    return false;
  }
  const [restOfLine = ''] = yaml.slice(range[1]).split('\n', 1);
  const start = restOfLine.indexOf('#');
  return start !== -1 && !HASH_TEXT.test(restOfLine.slice(start));
}

/** Quotes would make a text of a number, of true and of false. */
function noteBeside({ value }: Scalar): string {
  return typeof value === 'number' || typeof value === 'boolean' ? NOTE_BESIDE : COMMENT_LOST;
}

function lossInNumber({ value, source }: Scalar): string | undefined {
  if (typeof value !== 'number' || (source === String(value) && isKept(value))) {
    return undefined;
  }
  return isKept(value)
    ? `is not typed as a number is written: write ${value}, or put it in quotes if it is text`
    : 'is a number that would not be kept as it was typed: write a shorter one, or put it in quotes if it is text';
}

/** The processor writes a fraction with sixteen digits, and one such as 1e-7 as nought. */
function isKept(value: number): boolean {
  if (Number.isInteger(value)) {
    return Number.isSafeInteger(value);
  }
  return String(value).includes('.') && Number(value.toExponential(15)) === value;
}
