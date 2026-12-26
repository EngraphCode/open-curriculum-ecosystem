/**
 * Which files and folders the words of a job card may speak of: those of a command, and those
 * between backticks in what a step says.
 *
 * @packageDocumentation
 */

/** A text that may be a path. */
export interface SaidWord {
  readonly text: string;
  /** True where it is written as a path is, so that the card has to name it. */
  readonly isPath: boolean;
}

/** A word of a command, in which a part may stand in quotes, or what stands between two commands. */
const IN_QUOTES = String.raw`"(?:\\.|[^"\\])*"|'[^']*'`;
const WORD = new RegExp(String.raw`(?:[^\s"'\\;|&()<>]|\\.|${IN_QUOTES})+|[;|&()<>]+`, 'gu');
const BETWEEN = /^[;|&()<>]+$/u;
const QUOTE = /["'\\]/u;
/** What no path has here: the signs of a pattern, of a placeholder and of a variable. */
const NO_PATH = /[*?[\]{}()|^$+<>\\]|:\/\/|^@|^\w+=/u;
/** The endings of the kinds of file that are kept in a repository as text. */
const KNOWN_KINDS: ReadonlySet<string> = new Set(
  'css csv cjs cts html js json jsonld jsx md mjs mts py rq sh sql toml ts tsx ttl txt xml yaml yml'.split(
    ' ',
  ),
);
const ENDING = /[^/.]\.(\w+)$/u;
const BETWEEN_BACKTICKS = /`([^`\s]+)`/gu;

/**
 * Read the words of a command. An option is no path, nor is the word after it, which may be its
 * value, nor a word in quotes, which may be a pattern. Each of these may still name a file, so all
 * but the option's own name are given.
 */
export function wordsOfCommand(command: string): readonly SaidWord[] {
  const words: SaidWord[] = [];
  let isAfterOption = false;
  for (const [word] of command.matchAll(WORD)) {
    const isOption = word.startsWith('-');
    if (isOption) {
      words.push(...valueInOption(word));
    } else if (!BETWEEN.test(word)) {
      words.push({ text: withoutQuotes(word), isPath: !isAfterOption && isWrittenAsPath(word) });
    }
    isAfterOption = isOption && word !== '--' && !word.includes('=');
  }
  return words;
}

/** Read the paths between backticks in the words of a step. */
export const pathsInBackticks = (text: string): readonly SaidWord[] =>
  [...text.matchAll(BETWEEN_BACKTICKS)]
    .map(([, said = '']) => said)
    .filter((said) => !NO_PATH.test(said) && (said.includes('/') || isOfKnownKind(said)))
    .map((said) => ({ text: said, isPath: true }));

const isWrittenAsPath = (word: string): boolean =>
  word.includes('/') && !QUOTE.test(word) && !NO_PATH.test(word);

const isOfKnownKind = (said: string): boolean =>
  KNOWN_KINDS.has((ENDING.exec(said)?.[1] ?? '').toLowerCase());

function valueInOption(option: string): readonly SaidWord[] {
  const at = option.indexOf('=');
  return at < 0 ? [] : [{ text: withoutQuotes(option.slice(at + 1)), isPath: false }];
}

const withoutQuotes = (word: string): string => word.replaceAll(/["'\\]/gu, '');
