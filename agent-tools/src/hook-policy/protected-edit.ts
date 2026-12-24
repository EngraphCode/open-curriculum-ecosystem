import { isRunByFind } from './argv-options.js';
import { readingsOf, type PlacedCommand } from './command-place.js';
import { commandOf } from './command-reading.js';
import { GIVES_PATTERN, IN_PLACE_EDITORS } from './env-file-print.js';
import type { ActAt } from './protected-files.js';
import { receivedWords } from './received-words.js';
import { searchOf, type Search } from './search-reach.js';

/**
 * The files that the in-place edits of a command line change (`sed -i`,
 * `perl -i`): those it names, and the searches that give it the others.
 *
 * @packageDocumentation
 */

/** The option that edits in place, alone or after the options it can be written together with. */
const EDITS_IN_PLACE = /^(?:-[Enprslw0-9]*i|--in-place)/u;
/** An option whose next word is the script. */
const SCRIPT_IS_NEXT = /^(?:-[a-hj-zA-Z0-9]*[ef]|--(?:expression|file))$/u;
/** The parts of an operand that the shell or `xargs` fills in. */
const FILLED_IN = /\$\{[^}]*\}|\$[\w@*]+|\{\}|\$\(\)|``/gu;

/** The files that an in-place edit is given, the script left out; `undefined` for any other command. */
function editedFiles({ name, args }: PlacedCommand): readonly string[] | undefined {
  const words = receivedWords(args);
  const texts = words.map(({ text }) => text);
  if (!IN_PLACE_EDITORS.has(name) || !texts.some((text) => EDITS_IN_PLACE.test(text))) {
    return undefined;
  }
  const operands = words
    .filter(
      ({ text }, index) =>
        text !== '' && !text.startsWith('-') && !SCRIPT_IS_NEXT.test(texts[index - 1] ?? ''),
    )
    .map(({ text, nested }) => nested.reduce((left, body) => left.replace(body, ''), text));
  return texts.some((text) => GIVES_PATTERN.test(text)) ? operands : operands.slice(1);
}

/** The files that a command edits in place by name. */
export function editsOf(command: PlacedCommand): readonly ActAt[] {
  return (editedFiles(command) ?? []).flatMap((file) =>
    readingsOf(file, command.folder).map((path): ActAt => ({ path, act: 'write' })),
  );
}

/** Whether a command edits in place files that something else on the line finds for it. */
function editsWhatIsFound(command: PlacedCommand): boolean {
  const files = editedFiles(command);
  return (
    files !== undefined &&
    (commandOf(command.words).appendsArgs ||
      isRunByFind(command.words) ||
      files.some((file) => /^[./]*$/u.test(file.replaceAll(FILLED_IN, ''))))
  );
}

/**
 * The searches of a line that can give an in-place edit its files. The line is
 * judged as a whole: a search counts where it stands before the edit or in it, or
 * where a loop reads it (`done < <(…)`), and not where it only looks afterwards.
 */
export function searchesFeedingEdits(commands: readonly PlacedCommand[]): readonly Search[] {
  const last = commands.findLastIndex(editsWhatIsFound);
  const edit = commands[last];
  if (edit === undefined) {
    return [];
  }
  const isGivenTo = (before: PlacedCommand | undefined): boolean =>
    before === edit
      ? before.words.some(({ nested }) => nested.length > 0)
      : before?.name === 'done' && before.words.some(({ text }) => text.startsWith('<'));
  return commands
    .filter((_, index) => index <= last || isGivenTo(commands[index - 1]))
    .flatMap((command) => searchOf(command) ?? []);
}
