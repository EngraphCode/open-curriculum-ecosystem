import { redirectionWordKind, type RedirectionWordKind } from '../shell/redirections.js';
import type { ShellWord } from '../shell/shell-words.js';

/** What a word is as a redirection; an operator character that was quoted or escaped is text. */
function redirectionKind(word: ShellWord): RedirectionWordKind {
  const { text, literalFrom } = word;
  if (word.prefixesRedirection === true) {
    return 'glued';
  }
  if (literalFrom === undefined) {
    return redirectionWordKind(text);
  }
  return redirectionWordKind(text.slice(0, literalFrom)) === 'none' ? 'none' : 'glued';
}

/** The start of a zsh number range (`<->`, `<1-3>`); the scanner reads the `>` that closes it as a word of its own. */
const RANGE_START = /^<\d*-\d*$/u;

/** The words a command receives: a redirection and its target are the shell's. */
export function receivedWords(words: readonly ShellWord[]): readonly ShellWord[] {
  const kinds = words.map(redirectionKind);
  const takesNext = (index: number): boolean =>
    kinds[index] === 'operator' && !RANGE_START.test(words[index - 1]?.text ?? '');
  return words.filter((_, index) => kinds[index] === 'none' && !takesNext(index - 1));
}

/** An output redirection's operator at the start of a word. */
const OUTPUT = /^\d*(?:&>>|&>|>>&|>&|>>|>)[|!]?/u;

/** Whether a word opens a redirection of output; the `>` that closes a zsh number range does not. */
function redirectsOutput(word: ShellWord, before: ShellWord | undefined): boolean {
  return (
    OUTPUT.test(word.text) &&
    redirectionKind(word) !== 'none' &&
    !RANGE_START.test(before?.text ?? '')
  );
}

/** The files that the shell writes for a command (`> file`, `2>>file`, `&> file`); a descriptor is none. */
export function outputTargets(words: readonly ShellWord[]): readonly string[] {
  return words
    .flatMap((word, index) =>
      redirectsOutput(word, words[index - 1])
        ? word.text.replace(OUTPUT, '') || (words[index + 1]?.text ?? '')
        : [],
    )
    .filter((target) => !/^(?:\d*|-)$/u.test(target));
}
