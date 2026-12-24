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
