import { KEYWORDS, namesCommand, TAKES_OPERAND, WRAPPERS } from './command-wrappers.js';
import {
  followAssignment,
  isUnreadMint,
  type LineReading,
  type MintedNames,
} from './minted-names.js';
import { receivedWords } from './received-words.js';
import { basename } from '../shell/interpreter-script.js';
import type { ShellWord } from '../shell/shell-words.js';

/**
 * The command word of one simple command, and whether a `GH_TOKEN` reaches it:
 * the shell keywords, assignments and wrapper commands before it are stepped
 * past, and what they do to the token is followed.
 *
 * @packageDocumentation
 */

/** One simple command, read to its command word. */
export interface CommandWord {
  /** The command's basename, a wrapper's own where it runs no other, `lockf` for a word lost behind it; empty for a segment that names none. */
  readonly name: string;
  readonly args: readonly ShellWord[];
  /** The words before the command: keywords, assignments and wrappers. */
  readonly before: readonly ShellWord[];
  /** Whether a token reaches the command. */
  readonly token: boolean;
  /** Whether a wrapper adds words of its own to the command (`xargs`). */
  readonly appendsArgs: boolean;
}

/** What reaches a command from the commands before it. */
export interface ShellState {
  /** Whether a token is exported. */
  readonly exported: boolean;
  readonly names: MintedNames;
  readonly reading: LineReading;
}

/** The commands whose operands are assignments. */
const DECLARES: ReadonlySet<string> = new Set('export declare typeset local readonly'.split(' '));
const FIND_RUNS = /^-(?:exec|ok)(?:dir)?$/u;
const ASSIGNMENT = /^[A-Za-z_]\w*\+?=/u;
const TOKEN_ASSIGNMENT = 'GH_TOKEN=';
/** `env`'s options that keep the token from the command. */
const CLEARS_ENVIRONMENT = /^(?:-|-[a-zA-Z]*i|--ignore-environment)$/u;
const UNSETS_TOKEN = /^(?:-u|--unset=)GH_TOKEN$/u;

/** Words, and the state of the line they stand in. */
interface ReadWords extends ShellState {
  readonly words: readonly ShellWord[];
}

interface Cursor extends ReadWords {
  at: number;
  token: boolean;
  appendsArgs: boolean;
  /** The last wrapper stepped past; empty for none. */
  wrapper: string;
  /** Whether `lockf` was stepped past: it starts a program, so nothing after it changes this shell. */
  behindLockf: boolean;
}

function wordAt({ words }: ReadWords, at: number): string {
  return words[at]?.text ?? '';
}

function textAt(cursor: Cursor): string {
  return wordAt(cursor, cursor.at);
}

/**
 * Whether the word at `at` is the value a blanked quote split from the
 * assignment before it: read as text, `GH_TOKEN="$token" gh` is `GH_TOKEN=`,
 * `token`, `gh`, and `GH_TOKEN="" gh` is `GH_TOKEN=`, `gh`.
 */
function isSplitValue(line: ReadWords, at: number): boolean {
  const text = wordAt(line, at);
  return (
    line.reading === 'text' &&
    wordAt(line, at - 1).endsWith('=') &&
    text !== '' &&
    !ASSIGNMENT.test(text) &&
    !namesCommand(text)
  );
}

/**
 * Whether the assignment at `at` gives a token. A value that a command
 * substitution gives, there or in a variable whose length is not read since,
 * is none: a failed mint leaves it empty, and `gh` then falls back to the
 * stored credential.
 */
function givesToken(line: ReadWords, at: number): boolean {
  const word = line.words[at];
  if (word === undefined || word.nested.length > 0) {
    return false;
  }
  const value = isSplitValue(line, at + 1)
    ? wordAt(line, at + 1)
    : word.text.slice(TOKEN_ASSIGNMENT.length);
  return value !== '' && !isUnreadMint(line.names, value, line.reading);
}

function stepAssignment(cursor: Cursor): void {
  if (textAt(cursor).startsWith(TOKEN_ASSIGNMENT)) {
    cursor.token = givesToken(cursor, cursor.at);
  }
  if (!cursor.behindLockf) {
    followAssignment(cursor.names, cursor.words, cursor.at, cursor.reading);
  }
  cursor.at += isSplitValue(cursor, cursor.at + 1) ? 2 : 1;
}

/** Follow what one of `env`'s options does to the token. */
function followEnvironment(cursor: Cursor): void {
  const text = textAt(cursor);
  const unsets =
    UNSETS_TOKEN.test(text) ||
    (/^(?:-[a-zA-Z]*u|--unset)$/u.test(text) && wordAt(cursor, cursor.at + 1) === 'GH_TOKEN');
  if (unsets || CLEARS_ENVIRONMENT.test(text)) {
    cursor.token = false;
  }
}

/** Whether an option word's value is the next word: a long name the table holds, or a cluster ending in such a letter. */
function valueIsNext(text: string, valued: ReadonlySet<string>): boolean {
  if (text.startsWith('--')) {
    return valued.has(text);
  }
  const letters = Array.from(text.slice(1));
  return letters.findIndex((letter) => valued.has(`-${letter}`)) === letters.length - 1;
}

function stepWrapper(cursor: Cursor, name: string, valued: ReadonlySet<string>): void {
  cursor.at += 1;
  cursor.wrapper = name;
  cursor.behindLockf ||= name === 'lockf';
  cursor.appendsArgs ||= name === 'xargs';
  while (textAt(cursor).startsWith('-')) {
    if (name === 'env') {
      followEnvironment(cursor);
    }
    const text = textAt(cursor);
    cursor.at += text !== '-' && valueIsNext(text, valued) ? 2 : 1;
  }
  cursor.at += TAKES_OPERAND.has(name) ? 1 : 0;
}

/** Whether the word stands behind `lockf` and only a shell acts on it, so that it changes nothing for later commands. */
function isLostBehindLockf(cursor: Cursor): boolean {
  const text = textAt(cursor);
  if (ASSIGNMENT.test(text)) {
    // One behind a further wrapper can be `env`'s own.
    return cursor.wrapper === 'lockf';
  }
  const name = basename(text);
  return cursor.behindLockf && (DECLARES.has(name) || /^(?:cd|pushd|popd|unset)$/u.test(name));
}

/** Step past the word at the cursor where it stands before the command word; `false` at the command word. */
function step(cursor: Cursor): boolean {
  const text = textAt(cursor);
  const name = basename(text);
  // `command -v` names a command and runs none.
  const describes = name === 'command' && /^-p*[vV]/u.test(wordAt(cursor, cursor.at + 1));
  const valued = describes ? undefined : WRAPPERS.get(name);
  if (ASSIGNMENT.test(text)) {
    stepAssignment(cursor);
  } else if (valued !== undefined) {
    stepWrapper(cursor, name, valued);
  } else if (KEYWORDS.has(text)) {
    cursor.at += 1;
  } else {
    return stepFind(cursor, name);
  }
  return true;
}

/** Step from `find` to the command it runs on each file, if it runs one. */
function stepFind(cursor: Cursor, name: string): boolean {
  let runs = cursor.at + 1;
  while (runs < cursor.words.length && !FIND_RUNS.test(wordAt(cursor, runs))) {
    runs += 1;
  }
  if (name !== 'find' || runs === cursor.words.length) {
    return false;
  }
  cursor.at = runs + 1;
  return true;
}

/** Read one simple command to its command word, following the assignments before it. */
export function readCommandWord(segment: readonly ShellWord[], state: ShellState): CommandWord {
  const cursor: Cursor = {
    ...state,
    words: receivedWords(segment),
    at: 0,
    token: state.exported,
    appendsArgs: false,
    wrapper: '',
    behindLockf: false,
  };
  while (cursor.at < cursor.words.length && !isLostBehindLockf(cursor) && step(cursor)) {
    // Each step moves the cursor on.
  }
  return {
    name: isLostBehindLockf(cursor) ? 'lockf' : basename(textAt(cursor)) || cursor.wrapper,
    args: cursor.words.slice(cursor.at + 1),
    before: cursor.words.slice(0, cursor.at),
    token: cursor.token,
    appendsArgs: cursor.appendsArgs,
  };
}

/** What `export` or `unset` does to the exported token: gives it, takes it away, or neither (`null`). */
function exportChange({ name, args }: CommandWord, state: ShellState): boolean | null {
  const texts = args.map((word) => word.text);
  const removes = name === 'unset' || (name === 'export' && texts.includes('-n'));
  if (removes && texts.includes('GH_TOKEN')) {
    return false;
  }
  const at = texts.findLastIndex((text) => text.startsWith(TOKEN_ASSIGNMENT));
  return name === 'export' && at !== -1 ? givesToken({ ...state, words: args }, at) : null;
}

/** Whether a token is exported for the commands after this one, at the same shell level; follows what it declares. */
export function exportedAfter(command: CommandWord, state: ShellState): boolean {
  if (command.name === '') {
    // An assignment alone changes a variable already exported, and exports nothing.
    return state.exported && command.token;
  }
  if (DECLARES.has(command.name)) {
    command.args.forEach((_, at) => followAssignment(state.names, command.args, at, state.reading));
  }
  return exportChange(command, state) ?? state.exported;
}
