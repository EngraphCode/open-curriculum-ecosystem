/**
 * The text of a tier's template, from its entries.
 *
 * Every value is left empty, since the loader refuses an empty value and names its line, where a
 * sample would pass and stay. What an author is told of a field or a section is the ontology's: words
 * that do not make it clear are mended there, and never here. The words of the opening are here, since
 * they are the same for every tier.
 *
 * @packageDocumentation
 */

import type { FieldEntry, PartEntry, TemplateEntry, TierEntries } from './template-entries.js';

const HEAD = [
  'Fill in every value left empty, or take out the field, the entry or the heading where its words let you.',
  'Then take out these comments and those of the page.',
  'Put a value that holds a colon and a space in quotes.',
  'Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.',
];
/** The title and the summary. The heading is left empty, so a template that nobody filled in is refused. */
const OPENING = [
  '',
  '#',
  '',
  '<!--',
  'The title, the same as `title` above, letter for letter.',
  'Under it, one paragraph with no labels, about 80 words: the change, then why it matters, then how it will be done, about a sentence each. Write it for somebody who has nothing else open. No section below repeats it.',
  'On a plan that is only named, say of how it will be done only what is known so far.',
  '-->',
];
/** `id` is RDF's own, so the ontology has no words for it. */
const ID_WORDS = 'A random UUID in lower case, written once, such as `uuidgen` gives.';

const INDENT = '  ';
const ITEM = '- ';

/** A comment ends with its line, so words of more than one line are put on one. */
const comment = (words: string): string => `# ${words.replaceAll(/\s+/gu, ' ')}`;

/** What is said of a field or a heading, a line for each, and a line for each value that a field allows. */
function wordsOf(
  { definition, message, example }: TemplateEntry,
  values: FieldEntry['values'] = [],
): readonly string[] {
  return [
    definition,
    ...(message === undefined ? [] : [message]),
    ...values.map((value) => `\`${value.word}\`: ${value.definition}`),
    ...(example === undefined ? [] : [`Such as \`${example}\`.`]),
  ];
}

const indented = (lines: readonly string[]): readonly string[] =>
  lines.map((line) => `${INDENT}${line}`);

/** Make lines the one entry of a list, whose mark stands before the first that is no comment. */
function asItem(lines: readonly string[]): readonly string[] {
  const first = lines.findIndex((line) => !line.startsWith('#'));
  return lines.map((line, index) => {
    if (index < first) {
      return line;
    }
    return `${index === first ? ITEM : INDENT}${line}`;
  });
}

/** The first `id` of a part is the one that its message shows, in quotes. With none, it is left empty. */
function idLine(message: string): string {
  const [shown] = /"#[^"]+"/u.exec(message) ?? [];
  return shown === undefined ? 'id:' : `id: ${shown}`;
}

function partLines({ idMessage, fields }: PartEntry): readonly string[] {
  return [...(idMessage === undefined ? [] : [idLine(idMessage)]), ...fields.flatMap(fieldLines)];
}

/** What stands under the key of a field: its part, the mark of an empty entry, or nothing. */
function valueLines({ many, part }: FieldEntry): readonly string[] {
  if (part === undefined) {
    return many ? [ITEM.trimEnd()] : [];
  }
  return many ? asItem(partLines(part)) : partLines(part);
}

function fieldLines(field: FieldEntry): readonly string[] {
  const words = wordsOf(field, field.values).map(comment);
  return [...words, `${field.word}:`, ...indented(valueLines(field))];
}

function headingLines(heading: TemplateEntry): readonly string[] {
  return ['', `## ${heading.word}`, '', '<!--', ...wordsOf(heading), '-->'];
}

/** Write the template of a tier: its front matter, with the words of each field above it, its opening, and its headings. */
export function renderTemplate({ type, note, fields, headings }: TierEntries): string {
  const head = [...HEAD, ...(note === undefined ? [] : [note]), ID_WORDS];
  const lines = [
    '---',
    ...head.map(comment),
    'id:',
    `type: ${type}`,
    ...fields.flatMap(fieldLines),
    '---',
    ...OPENING,
    ...headings.flatMap(headingLines),
  ];
  return `${lines.join('\n')}\n`;
}
