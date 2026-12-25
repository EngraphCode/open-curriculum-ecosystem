import { continuesRedirection, isRedirectionPrefix, type Heredoc } from './redirections.js';

/**
 * The scanner's state while it reads one command line: the segments closed
 * so far, the words of the open segment, the word being read with the
 * substitution bodies it carries, and the here-documents announced on the
 * line.
 */

/** One sub-shell of the line, a pair of bare parentheses; the same object for every command in it. */
export interface Subshell {
  /** The sub-shell that it stands in; `undefined` for the line's own shell. */
  readonly outer: Subshell | undefined;
}

/**
 * One shell word: its text after quote removal, and the bodies of any command
 * substitutions it carries (from unquoted or double-quoted text; a
 * single-quoted span is literal).
 */
export interface ShellWord {
  readonly text: string;
  readonly nested: readonly string[];
  /** Where its first quoted or escaped text begins, for a word that has some. */
  readonly literalFrom?: number;
  /** Set on the last word of a command whose output a pipe carries to the next one. */
  readonly piped?: true;
  /** Set on the first word of a command that a sub-shell runs. */
  readonly subshell?: Subshell;
  /** Written against the redirection after it, whose descriptor it names (`{fd}>x`, `2<<E`). */
  readonly prefixesRedirection?: true;
}

/** The scanner's mutable state over one command line; the segments closed so far are its result. */
export interface ScanState {
  readonly segments: ShellWord[][];
  words: ShellWord[];
  word: string;
  inWord: boolean;
  /** The last character of the word came from quoting or an escape, so it is text, never an operator's. */
  literal: boolean;
  /** Where the word's first quoted or escaped text begins; `null` while it has none. */
  literalFrom: number | null;
  nested: string[];
  /** The rest of the line is already carried as nested commands, since shells part on where a span ended. */
  restNested: boolean;
  /** The end of the last line found to close every quote it opens after a glob flag, so that it is read for that once. */
  quotesCloseUntil: number;
  heredocs: Heredoc[];
  /** The sub-shell being read; `undefined` in the line's own shell. */
  subshell: Subshell | undefined;
}

/** The state before any of the line is read. */
export function startScan(): ScanState {
  return {
    segments: [],
    words: [],
    word: '',
    inWord: false,
    literal: false,
    literalFrom: null,
    restNested: false,
    quotesCloseUntil: 0,
    nested: [],
    heredocs: [],
    subshell: undefined,
  };
}

/** Add quoted or escaped text to the word being read. */
export function addLiteral(state: ScanState, text: string): void {
  state.literalFrom ??= state.word.length;
  state.word += text;
  state.inWord = true;
  state.literal = true;
}

/** Close the word being read, if any, into the open segment with the substitution bodies it carries. */
export function endWord(state: ScanState): void {
  if (state.inWord) {
    const { word: text, nested, literalFrom } = state;
    state.words.push(literalFrom === null ? { text, nested } : { text, nested, literalFrom });
  }
  state.word = '';
  state.inWord = false;
  state.literal = false;
  state.literalFrom = null;
  state.nested = [];
}

/** Close the word being read and the open segment; a segment with no words is not recorded. */
export function endSegment(state: ScanState): void {
  endWord(state);
  const { words, subshell } = state;
  const [first, ...rest] = words;
  if (first !== undefined) {
    state.segments.push(subshell === undefined ? words : [{ ...first, subshell }, ...rest]);
  }
  state.words = [];
}

/** Enter or leave a sub-shell at a parenthesis; one that closes nothing is passed over. */
function followSubshell(operator: string, state: ScanState): void {
  if (operator === '(') {
    state.subshell = { outer: state.subshell };
  } else if (operator === ')') {
    state.subshell = state.subshell?.outer;
  }
}

/** Close the open segment at an operator; a pipe marks the command before it, which a parenthesis may have closed (`(env) | sort`). */
export function endSegmentAt(operator: string, state: ScanState): void {
  endSegment(state);
  followSubshell(operator, state);
  if (operator !== '|' && operator !== '|&') {
    return;
  }
  const words = state.segments.at(-1);
  const last = words?.pop();
  if (words !== undefined && last !== undefined) {
    words.push({ ...last, piped: true });
  }
}

/** The characters a redirection operator is made of; a `&` here is one `isRedirectionPart` kept. */
const REDIRECTION_CHARACTERS: ReadonlySet<string> = new Set(['<', '>', '&']);

/** The word being read so far; empty at a word start. Read only at an operator, since each read flattens the growing word. */
function currentWord(state: ScanState): string {
  return state.inWord ? state.word : '';
}

/** The last character of the word being read as an operator's character: empty at a word start or after quoted or escaped text. */
export function lastCharacter(state: ScanState): string {
  return state.literal ? '' : currentWord(state).slice(-1);
}

/** End the word that a redirection is written against, marked where it names that redirection's descriptor. */
export function endWordAtRedirection(state: ScanState): void {
  const isPrefix = state.literalFrom === null && isRedirectionPrefix(currentWord(state));
  endWord(state);
  const word = state.words.at(-1);
  if (isPrefix && word !== undefined) {
    state.words.splice(-1, 1, { ...word, prefixesRedirection: true });
  }
}

/** Before a redirection character an ordinary word ends; an IO number, a lone `&` or an operator so far continues, unless quoted or escaped text wrote it. */
export function endWordBeforeRedirection(char: string, state: ScanState): void {
  if (!REDIRECTION_CHARACTERS.has(char)) {
    return;
  }
  if (state.literal || !continuesRedirection(currentWord(state))) {
    endWordAtRedirection(state);
  }
}
