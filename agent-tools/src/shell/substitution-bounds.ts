/**
 * Where a command substitution ends, for the shell-word scanner: the `)`
 * closing a `$(` (balanced past nested parentheses, quoted spans and
 * escapes) and the first unescaped backtick closing a backtick pair; and
 * where a comment begins and ends.
 *
 * @packageDocumentation
 */

/** The index just past a quoted span opened at `index` (the line's end when unterminated). */
function skipQuotedSpan(command: string, index: number): number {
  const quote = command[index] ?? '';
  let cursor = index + 1;
  while (cursor < command.length && command[cursor] !== quote) {
    cursor += quote === '"' && command[cursor] === '\\' ? 2 : 1;
  }
  return cursor + 1;
}

/** The index just past the opaque text at `index` (an escape pair or a quoted span), or `null` when it is plain. */
function skipOpaque(command: string, index: number): number | null {
  const char = command[index] ?? '';
  if (char === '\\') {
    return index + 2;
  }
  return char === '"' || char === "'" ? skipQuotedSpan(command, index) : null;
}

/** The opening of a substitution that hands `cat` a here-document with a quoted delimiter. */
const LITERAL_DOCUMENT = /\(cat <<'(\w+)'\n/uy;

/**
 * The index of the `)` closing `$(cat <<'EOF' … EOF)`, whose `(` is at
 * `start`: the first `)` after the document's own end, whatever quotes and
 * parentheses its text holds. `null` when the substitution is anything else.
 */
function literalDocumentClose(command: string, start: number): number | null {
  LITERAL_DOCUMENT.lastIndex = start;
  const opening = LITERAL_DOCUMENT.exec(command);
  if (opening === null) {
    return null;
  }
  const lastLine = `\n${opening[1] ?? ''}\n`;
  const end = command.indexOf(lastLine, LITERAL_DOCUMENT.lastIndex - 1);
  if (end === -1) {
    return null;
  }
  let close = end + lastLine.length;
  while (/\s/u.test(command[close] ?? '')) {
    close += 1;
  }
  return command[close] === ')' ? close : null;
}

/**
 * The index of the `)` closing a `$(` opened at `start`, honouring nesting,
 * quoted spans and escapes inside the body, and reading a literal document as
 * `literalDocumentClose` does; the line's end when unclosed.
 */
export function findSubstitutionClose(command: string, start: number): number {
  return literalDocumentClose(command, start) ?? findBalancedClose(command, start);
}

/** The index of the `)` that balances the `(` at `start`, past quoted spans and escapes. */
function findBalancedClose(command: string, start: number): number {
  let depth = 0;
  let index = start;
  while (index < command.length) {
    const opaqueEnd = skipOpaque(command, index);
    if (opaqueEnd !== null) {
      index = opaqueEnd;
      continue;
    }
    const char = command[index] ?? '';
    depth += char === '(' ? 1 : 0;
    depth -= char === ')' ? 1 : 0;
    if (char === ')' && depth === 0) {
      return index;
    }
    index += 1;
  }
  return command.length;
}

/** The index of the first unescaped backtick at or after `start`; the line's end when there is none. */
export function findBacktickClose(command: string, start: number): number {
  let index = start;
  while (index < command.length && command[index] !== '`') {
    index += command[index] === '\\' ? 2 : 1;
  }
  return index;
}

/**
 * A zsh glob flag from its parenthesis, where the rest of its line closes every quote it opens;
 * any other hash there opens a comment.
 */
const GLOB_FLAG = /\(#[^\s()'"]+\)/uy;

/** A quoted span that closes and holds nothing the shell expands. */
const CLOSED_QUOTE = /(?<!\$)(?:'[^'\n]*'|"[^"\n\\`$]*")/gu;

/** What may leave something open once the closed quotes are out: a quote, an escape, a here-document, an expansion. */
const MAY_STAY_OPEN = /['"\\`]|<<|\$[({]/u;

/** What the scanner knows where a comment may open. */
interface CommentScan {
  readonly inWord: boolean;
  /** The end of the last line found to close every quote it opens after a glob flag. */
  quotesCloseUntil: number;
}

/**
 * The index of the newline that ends the comment opened at `index`, or the end of the line's text;
 * `null` when none opens there: a comment is a `#` at a word start that is not a glob flag's hash.
 * The rest of a line is read once: where it closes its quotes after one flag, it does after each
 * later one; where it does not, it is all comment.
 */
export function findCommentEnd(command: string, index: number, scan: CommentScan): number | null {
  if (command[index] !== '#' || scan.inWord) {
    return null;
  }
  GLOB_FLAG.lastIndex = Math.max(0, index - 1);
  const isFlagShaped = GLOB_FLAG.test(command);
  if (isFlagShaped && index < scan.quotesCloseUntil) {
    return null;
  }
  const afterFlag = GLOB_FLAG.lastIndex;
  const newline = command.indexOf('\n', index);
  const end = newline === -1 ? command.length : newline;
  if (
    !isFlagShaped ||
    MAY_STAY_OPEN.test(command.slice(afterFlag, end).replaceAll(CLOSED_QUOTE, 'x'))
  ) {
    return end;
  }
  scan.quotesCloseUntil = end;
  return null;
}
