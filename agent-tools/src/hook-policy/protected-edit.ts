import { readingsOf, type PlacedCommand } from './command-place.js';
import { commandOf } from './command-reading.js';
import { EDITS_IN_PLACE, GIVES_PATTERN, IN_PLACE_EDITORS } from './env-file-print.js';
import type { ActAt } from './protected-files.js';
import { searchOf, type Search } from './file-search.js';
import { loopFrom, namesVariable, outputGoesTo } from './output-flow.js';
import { receivedWords } from './received-words.js';

/**
 * The files that the in-place edits of a command line change (`sed -i`,
 * `perl -i`): those it names, and the searches that give it the others.
 *
 * @packageDocumentation
 */

/** An option whose next word is the script. */
const SCRIPT_IS_NEXT = /^(?:-[a-hj-zA-Z0-9]*[ef]|--(?:expression|file))$/u;
/** The parts of an operand that the shell, `xargs` or `find` fills in. */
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
      files.some((file) => /^[./]*$/u.test(file.replaceAll(FILLED_IN, ''))))
  );
}

/**
 * The files that a line edits in place one by one, named after the `in` of a loop
 * (`for f in .agent/rules/*.md; do sed -i … "$f"; done`).
 */
export function loopedEditsOf(line: readonly PlacedCommand[]): readonly ActAt[] {
  return line
    .filter(({ name }) => name === 'for')
    .flatMap((loop) => {
      const variable = loop.args[0]?.text ?? '';
      // The text of a substitution is no place; what it finds is judged as a search.
      const places = loop.args.slice(2).filter(({ nested }) => nested.length === 0);
      const isEdited = (file: string): boolean => namesVariable(file.split('/')[0] ?? '', variable);
      return loopFrom(line, loop).some((run) => editedFiles(run)?.some(isEdited) === true)
        ? places.flatMap(({ text }) => readingsOf(text, loop.folder))
        : [];
    })
    .map((path) => ({ path, act: 'write' }));
}

/** The searches of a line whose output goes to an in-place edit; one that only prints does not count. */
export function searchesFeedingEdits(line: readonly PlacedCommand[]): readonly Search[] {
  const edits = new Set<PlacedCommand | undefined>(line.filter(editsWhatIsFound));
  if (edits.size === 0) {
    return [];
  }
  // A set also gives what is added while it is read: each command that holds an edit.
  for (const edit of edits) {
    edits.add(edit?.within);
  }
  const feedsEdit = outputGoesTo(line, (command) => edits.has(command));
  return line.flatMap((command) => {
    const search = searchOf(command);
    return search !== undefined && feedsEdit(command) ? [search] : [];
  });
}
