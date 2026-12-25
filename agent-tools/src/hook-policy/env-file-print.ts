import { receivedWords } from './received-words.js';
import { basename } from '../shell/interpreter-script.js';
import type { ShellWord } from '../shell/shell-words.js';

/**
 * Whether a command would print the contents of an env file (`.env`,
 * `.env.local`, …; a tracked template, whose name ends in `.example`, `.sample`
 * or `.template`, holds no value). Loading the file, copying it, listing it and
 * counting its lines print nothing.
 *
 * @packageDocumentation
 */

/** Commands that print the files they are given. */
const PRINTERS: ReadonlySet<string> = new Set(
  (
    'cat tac nl less more bat batcat head tail sort uniq cut paste column fold rev strings ' +
    'xxd od hexdump base64 diff comm join dd'
  ).split(' '),
);

/** Commands that print from the files they are given, after a first operand that is a pattern or a script. */
const PATTERN_PRINTERS: ReadonlySet<string> = new Set(
  'grep egrep fgrep rg ag ack sed gsed awk gawk mawk perl jq yq'.split(' '),
);

/** Commands that search, whose options below print a count, a file name or nothing. */
const SEARCHERS: ReadonlySet<string> = new Set(['grep', 'egrep', 'fgrep', 'rg']);
const PRINTS_NO_LINE = /^(?:-[HFhinosvwx]*[lcq]+|--count|--files-with-matches|--quiet)$/u;
/** Editors that rewrite the file in place and print nothing. */
export const IN_PLACE_EDITORS: ReadonlySet<string> = new Set(['sed', 'gsed', 'perl']);
export const EDITS_IN_PLACE = /^(?:-[Enprslw0-9]*i|--in-place)/u;
/** The pattern or script given by an option, so that every operand is a file. */
export const GIVES_PATTERN = /^(?:-[A-Za-z]*[ef]|--(?:regexp|file|expression))/u;

/** A search's option whose next word is a pattern. */
const PATTERN_IS_NEXT = /^(?:-[Finosvwx]*e|--regexp)$/u;
/** How the name of a tracked template, which holds no value, ends (`.env.example`, `.env.local.example`). */
const HOLDS_NO_VALUE = /\.(?:example|sample|template)$/u;
/** A git pathspec that leaves files out (`:!apps/.env*`, `:^apps/.env`, `:(exclude)apps/.env`). */
export const EXCLUDES = /^:(?:[!^]|\([^)]*exclude)/u;

/** Whether a word names an env file, alone, at the end of a path or as an option's value (`if=.env`). */
function namesEnvFile(text: string): boolean {
  if (EXCLUDES.test(text)) {
    return false;
  }
  const name = text.replace(/^\d*</u, '').split(/[/:=]/u).at(-1)?.toLowerCase() ?? '';
  return /^\.env(?![a-z])/u.test(name) && !HOLDS_NO_VALUE.test(name);
}

/** The operands among the words the command receives; a pattern that a search's option gives is left out. */
function readOperands(name: string, words: readonly ShellWord[]): readonly string[] {
  const texts = receivedWords(words).map((word) => word.text);
  return texts.filter(
    (text, index) =>
      !text.startsWith('-') &&
      !(SEARCHERS.has(name) && PATTERN_IS_NEXT.test(texts[index - 1] ?? '')),
  );
}

/** Whether the command's options make it print no line of the files it reads. */
function printsNoLine(name: string, texts: readonly string[]): boolean {
  return (
    name === 'wc' ||
    (SEARCHERS.has(name) && texts.some((text) => PRINTS_NO_LINE.test(text))) ||
    (IN_PLACE_EDITORS.has(name) && texts.some((text) => EDITS_IN_PLACE.test(text)))
  );
}

/** Whether an env file is the command's standard input. */
function readsEnvFileAsInput(texts: readonly string[]): boolean {
  return texts.some(
    (text, index) =>
      (/^\d*<[^<>&]/u.test(text) && namesEnvFile(text)) ||
      (/^\d*<$/u.test(text) && namesEnvFile(texts[index + 1] ?? '')),
  );
}

/** Whether one simple command would print an env file. */
export function printsEnvFile(words: readonly ShellWord[]): boolean {
  const texts = words.map((word) => word.text);
  const isPrinter = (text: string): boolean =>
    PRINTERS.has(basename(text)) || PATTERN_PRINTERS.has(basename(text));
  const at = texts.findIndex(isPrinter);
  const name = basename(texts[at === -1 ? 0 : at] ?? '');
  if (printsNoLine(name, texts)) {
    return false;
  }
  if (at === -1) {
    return readsEnvFileAsInput(texts);
  }
  const after = texts.slice(at + 1);
  const operands = readOperands(name, words.slice(at + 1));
  const patternFirst =
    PATTERN_PRINTERS.has(name) && !after.some((text) => GIVES_PATTERN.test(text));
  const read = [...texts.slice(0, at), ...(patternFirst ? operands.slice(1) : operands)];
  return read.some(namesEnvFile) || readsEnvFileAsInput(texts);
}
