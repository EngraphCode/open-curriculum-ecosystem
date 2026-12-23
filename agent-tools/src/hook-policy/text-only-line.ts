import { literalDocumentClose } from '../shell/substitution-bounds.js';
import type { ScannedCommand, ShellWord } from '../shell/shell-words.js';

/**
 * Whether a command line only searches for, prints or records text, so that a
 * git command named inside a quoted string or a here-document cannot run.
 *
 * The answer is yes only when every command in the line is one of the few
 * below, spelt plainly, and every file it writes is a Markdown or plain-text
 * file. A line with anything else in it (a shell, a variable assignment, a
 * comment, a bare parenthesis, a substitution other than a literal document, a
 * script being written) is not a text-only line, and the guard reads it as it
 * reads every other.
 *
 * @packageDocumentation
 */

/** Commands that run nothing they are given, under any option. */
const TEXT_COMMANDS: ReadonlySet<string> = new Set([
  'cat',
  'cd',
  'echo',
  'egrep',
  'fgrep',
  'grep',
  'head',
  'ls',
  'pwd',
  'tail',
  'true',
  'wc',
]);

/** Git subcommands that read or record text. */
const GIT_TEXT_SUBCOMMANDS: ReadonlySet<string> = new Set([
  'add',
  'commit',
  'diff',
  'grep',
  'log',
  'rev-parse',
  'show',
  'status',
]);

/** `gh` commands that send text to GitHub. */
const GH_TEXT_COMMANDS: ReadonlySet<string> = new Set(['api', 'issue', 'pr']);

/** A git option that can name a program to run or a file to write (`git grep -O`, `git log --output`). */
const GIT_OPTION_WITH_EFFECT = /^-(?:-o[pu]|[^-]*O)/u;
/** The words a plain push may carry: a name, or an option that takes nothing. */
const PLAIN_PUSH_WORD = /^(?:-u|-q|--set-upstream|--quiet|[A-Za-z0-9][\w./-]*|2>&1)$/u;
/** A ripgrep option that names a program to run. */
const RG_OPTION_WITH_EFFECT = /^--(?:pre|hostname-bin)/u;

function isGitTextCommand(texts: readonly string[]): boolean {
  const [subcommand = '', ...rest] = texts.slice(texts[1] === '-C' ? 3 : 1);
  return subcommand === 'push'
    ? rest.every((text) => PLAIN_PUSH_WORD.test(text))
    : GIT_TEXT_SUBCOMMANDS.has(subcommand) &&
        !rest.some((text) => GIT_OPTION_WITH_EFFECT.test(text));
}

/** Whether a command, by its words, only handles text. A shell can evaluate a subscript in an operand of `printf`. */
function isTextCommand(texts: readonly string[]): boolean {
  const [name = '', first = ''] = texts;
  switch (name) {
    case 'git':
      return isGitTextCommand(texts);
    case 'gh':
      return GH_TEXT_COMMANDS.has(first);
    case 'rg':
      return !texts.some((text) => RG_OPTION_WITH_EFFECT.test(text));
    case 'printf':
      return !first.startsWith('-') && !texts.some((text) => text.includes('['));
    default:
      return TEXT_COMMANDS.has(name);
  }
}

const REDIRECTION = /^(?:\d*|&)[<>][<>&|]*/u;
/** Where a text-only line may write: the null device or a text document, or by `>&` another descriptor. */
const TEXT_TARGET = /^(?:\/dev\/null|.*\.(?:md|txt))$/u;
const DESCRIPTOR = /^(?:\d+|-)$/u;

/** Whether each file the command writes by a redirection is a text document. */
function writesOnlyDocuments(texts: readonly string[]): boolean {
  return texts.every((text, index) => {
    const operator = REDIRECTION.exec(text)?.[0] ?? '';
    const target = text.slice(operator.length) || (texts[index + 1] ?? '');
    return (
      !operator.includes('>') ||
      TEXT_TARGET.test(target) ||
      (operator.endsWith('>&') && DESCRIPTOR.test(target))
    );
  });
}

/**
 * Text a shell may read otherwise than the scanner does: an expansion it can
 * evaluate as code (a plain `$NAME` or `${NAME}` is a value), and a blank other
 * than a space, a tab or a newline.
 */
const READ_DIFFERENTLY = /\$(?:\[|\{(?![A-Za-z_]\w*\}))|[^\S \t\n]/u;
/** A here-document operator as the scanner hands it over, with a delimiter of plain letters. */
const PLAIN_HEREDOC = /^<<-?\w+$/u;

/**
 * Whether the word is one double-quoted literal document, the way a message
 * of several lines is passed: `"$(cat <<'EOF' … EOF)"` and nothing more.
 */
function isQuotedDocument(command: string, word: ShellWord): boolean {
  const substitution = `$(${word.nested.join('')})`;
  const start = command.indexOf(` "${substitution}"`);
  return (
    word.text === substitution &&
    start !== -1 &&
    literalDocumentClose(command, start + 3) === start + 1 + substitution.length
  );
}

/**
 * Whether each here-document starts where the scanner says: its delimiter is
 * plain, and no quoted newline leaves the start of its text in doubt.
 */
function startsHeredocsPlainly(words: readonly ShellWord[]): boolean {
  const heredocs = words.filter((word) => /^<<(?!<)/u.test(word.text));
  return (
    heredocs.length === 0 ||
    (heredocs.every((word) => PLAIN_HEREDOC.test(word.text)) &&
      !words.some((word) => word.text.includes('\n')))
  );
}

/** Whether every command in the line only searches for, prints or records text. */
export function isTextOnlyLine(command: string, { segments, plain }: ScannedCommand): boolean {
  const words = segments.flat();
  const substituting = words.filter((word) => word.nested.length > 0);
  return (
    !READ_DIFFERENTLY.test(command) &&
    plain &&
    startsHeredocsPlainly(words) &&
    substituting.length <= 1 &&
    substituting.every((word) => isQuotedDocument(command, word)) &&
    segments
      .map((segment) => segment.map((word) => word.text))
      .every((texts) => isTextCommand(texts) && writesOnlyDocuments(texts))
  );
}
