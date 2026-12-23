import { redirectionWordKind, type RedirectionWordKind } from '../shell/redirections.js';
import type { ShellWord } from '../shell/shell-words.js';

/** What a word is as a redirection; an operator character that was quoted or escaped is text. */
function redirectionKind({ text, literalFrom }: ShellWord): RedirectionWordKind {
  if (literalFrom === undefined) {
    return redirectionWordKind(text);
  }
  return redirectionWordKind(text.slice(0, literalFrom)) === 'none' ? 'none' : 'glued';
}

/** The words a command receives: a redirection and its target are the shell's. */
export function receivedWords(words: readonly ShellWord[]): readonly ShellWord[] {
  const kinds = words.map(redirectionKind);
  return words.filter((_, index) => kinds[index] === 'none' && kinds[index - 1] !== 'operator');
}
