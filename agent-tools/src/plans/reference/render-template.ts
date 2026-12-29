/**
 * The text of a tier's template, from its entries.
 *
 * Every value is left empty, since the loader refuses an empty value and names its line, where a
 * sample would pass and stay. What an author is told of a field or a section is the ontology's: words
 * that do not make it clear are mended there, and never here. The words of the opening are here, since
 * they are the same for every tier, but for the first paragraph of a vision, and for an open question
 * on a level whose pages are agreed before there is a plan that could hold it.
 *
 * @packageDocumentation
 */

import type { FieldEntry, PartEntry, TemplateEntry, TierEntries } from './template-entries.js';
import type { SizeLimits } from './tier-facts.js';

const HEAD = [
  'Fill in every value left empty, or take out the field, the entry or the heading where its words let you.',
  'Then take out these comments and those of the page.',
  'Put a value that holds a colon and a space in quotes.',
  'Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.',
  'Leave each `id: new` as it is: `pnpm agent-tools:plans --stamp` writes an id in its place, and the `version`. Only where another plan, or another line of this file, points to that id, write it now, in both places: `pnpm agent-tools:plans --ids 5` prints five new ones.',
];
/** What the first paragraph of a vision holds, by what an author writes as its `type`. */
const VISION = 'Vision';
const SUMMARY_OF_VISION =
  'what the repository holds, and whom it is for. The vision itself stands under `## The vision`.';
const SUMMARY_OF_OTHERS =
  'the change, then how it will be done. Why it matters stands under `## Why`.';

/** The levels above those whose pages hold open questions, by what an author writes as `type`. */
const ABOVE_THE_QUESTIONS: ReadonlySet<string> = new Set([VISION, 'Initiative']);
const OPEN_QUESTION =
  'Something that matters and is not known is an open question. It stands once, on the page of the delivery plan or the strategic plan that it holds up, and begins `Open, for the owner:`, or says who else answers it.';
const NO_PLAN_YET =
  ' Until there is such a plan, write the question in the description of the pull request that brings this page, and put it to the owner when they are asked to agree to the page.';

/** The title and the summary. The heading is left empty, so a template that nobody filled in is refused. */
const opening = (type: string, answers: string | undefined): readonly string[] => [
  '',
  '#',
  '',
  '<!--',
  'The title, the same as `title` above, letter for letter.',
  `Under it, one paragraph with no labels, about 80 words: ${type === VISION ? SUMMARY_OF_VISION : SUMMARY_OF_OTHERS} Write it for somebody who has nothing else open. No section below repeats it.`,
  `${OPEN_QUESTION}${ABOVE_THE_QUESTIONS.has(type) ? NO_PLAN_YET : ''}`,
  ...(answers === undefined ? [] : [answers]),
  '-->',
];

const COUNT = new Intl.NumberFormat('en-GB');

const limitsLine = ({ lines, characters, frontMatter }: SizeLimits): string =>
  `The front matter has at most ${COUNT.format(frontMatter)} characters, and the page below it at most ${COUNT.format(lines)} lines and ${COUNT.format(characters)} characters.`;

const fileLine = (file: string): string =>
  `The file lies at \`${file}\` in the folder of its repository's plans. To check it, run \`pnpm agent-tools:plans\` with \`--root <repository>=<that folder>\` for its repository, and for each that its plans are read with.`;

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

const ID_LINE = 'id: new';

const partLines = ({ fields }: PartEntry): readonly string[] => [
  ID_LINE,
  ...fields.flatMap(fieldLines),
];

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
export function renderTemplate(tier: TierEntries): string {
  const { type, note, limits, file, answers, fields, headings } = tier;
  const head = [
    ...HEAD,
    ...(limits === undefined ? [] : [limitsLine(limits)]),
    ...(file === undefined ? [] : [fileLine(file)]),
    ...(note === undefined ? [] : [note]),
  ];
  const lines = [
    '---',
    ...head.map(comment),
    ID_LINE,
    `type: ${type}`,
    ...fields.flatMap(fieldLines),
    '---',
    ...opening(type, answers),
    ...headings.flatMap(headingLines),
  ];
  return `${lines.join('\n')}\n`;
}
