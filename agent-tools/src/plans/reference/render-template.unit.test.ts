/**
 * Proves the text of a template, letter for letter, from entries that are invented and stand here.
 */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { buildGraph, readOntology } from '../build-graph.js';
import { NO_LISTS } from '../list-facts.js';
import { NO_PLACES, ontologyFiles } from '../test-helpers/samples.js';
import { renderTemplate } from './render-template.js';
import type { FieldEntry, TemplateEntry, TierEntries } from './template-entries.js';

/** A field that takes one value and has nothing inside it, but for what is given. */
function field(word: string, given: Partial<FieldEntry> = {}): FieldEntry {
  return {
    word,
    definition: `What ${word} means.`,
    message: `The rule of ${word}.`,
    example: undefined,
    many: false,
    values: [],
    part: undefined,
    ...given,
  };
}

const WHY: TemplateEntry = {
  word: 'Why grow it',
  definition: 'Its purpose.',
  message: 'Say why.',
  example: undefined,
};

const SOILS = [
  { word: 'loam', definition: 'It holds water.' },
  { word: 'fine sand', definition: 'It drains.' },
];

const GARDEN: TierEntries = {
  type: 'GardenPlan',
  name: 'garden-plan',
  note: 'Keep it to one garden.',
  file: 'garden-plans/<name>.md',
  answers: 'The five say what this garden adds.',
  limits: { lines: 20, characters: 12000, frontMatter: 900 },
  fields: [
    field('title'),
    field('helps', { message: undefined, example: '- <the id of a plan>', many: true }),
    field('beds', {
      many: true,
      part: {
        fields: [
          field('soil', { example: 'loam', values: SOILS }),
          field('rows', {
            many: true,
            part: { fields: [field('crop'), field('gap')] },
          }),
        ],
      },
    }),
    field('agreed', { part: { fields: [field('at'), field('where')] } }),
  ],
  headings: [
    WHY,
    { word: 'Notes', definition: 'What is left.', message: undefined, example: 'It rained.' },
  ],
};

const GARDEN_TEXT = `---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after \`Such as\`. Where only some values are allowed, a line for each says what it means.
# Leave each \`id: new\` as it is: \`pnpm agent-tools:plans --stamp\` writes an id in its place, and the \`version\`. Only where another plan, or another line of this file, points to that id, write it now, in both places: \`pnpm agent-tools:plans --ids 5\` prints five new ones.
# The front matter has at most 900 characters, and the page below it at most 20 lines and 12,000 characters.
# The file lies at \`garden-plans/<name>.md\` in the folder of its repository's plans. To check it, run \`pnpm agent-tools:plans\` with \`--root <repository>=<that folder>\` for its repository, and for each that its plans are read with.
# Keep it to one garden.
id: new
type: GardenPlan
# What title means.
# The rule of title.
title:
# What helps means.
# Such as \`- <the id of a plan>\`.
helps:
  -
# What beds means.
# The rule of beds.
beds:
  - id: new
    # What soil means.
    # The rule of soil.
    # \`loam\`: It holds water.
    # \`fine sand\`: It drains.
    # Such as \`loam\`.
    soil:
    # What rows means.
    # The rule of rows.
    rows:
      - id: new
        # What crop means.
        # The rule of crop.
        crop:
        # What gap means.
        # The rule of gap.
        gap:
# What agreed means.
# The rule of agreed.
agreed:
  id: new
  # What at means.
  # The rule of at.
  at:
  # What where means.
  # The rule of where.
  where:
---

#

<!--
The title, the same as \`title\` above, letter for letter.
Under it, one paragraph with no labels, about 80 words: the change, then how it will be done. Why it matters stands under \`## Why\`. Write it for somebody who has nothing else open. No section below repeats it.
Something that matters and is not known is an open question. It stands once, on the page of the delivery plan or the strategic plan that it holds up, and begins \`Open, for the owner:\`, or says who else answers it.
The five say what this garden adds.
-->

## Why grow it

<!--
Its purpose.
Say why.
-->

## Notes

<!--
What is left.
Such as \`It rained.\`.
-->
`;

const BARE: TierEntries = {
  type: 'NotePlan',
  name: 'note-plan',
  note: undefined,
  file: undefined,
  answers: undefined,
  limits: undefined,
  fields: [],
  headings: [],
};

describe('the text of a template', () => {
  it('has every field with its words above it, then the opening, and then every heading', () => {
    expect(renderTemplate(GARDEN)).toBe(GARDEN_TEXT);
  });

  it('says of the opening paragraph only what holds for its own level', () => {
    const vision = renderTemplate({ ...BARE, type: 'Vision' });
    const other = renderTemplate(BARE);

    expect(vision).toContain('about 80 words: what the repository holds, and whom it is for.');
    expect(vision).not.toContain('the change, then how it will be done');
    expect(other).toContain('about 80 words: the change, then how it will be done.');
    expect(other).not.toContain('what the repository holds');
  });

  it.each(['Vision', 'Initiative'])(
    'says where an open question goes before a plan can hold it, on a level above: %s',
    (type) => {
      const before =
        'Until there is such a plan, write the question in the description of the pull request';

      expect(renderTemplate({ ...BARE, type })).toContain(before);
      expect(renderTemplate(BARE)).not.toContain(before);
    },
  );

  it('has no line for a note that the tier does not have', () => {
    const noted = renderTemplate({ ...BARE, note: 'Keep it short.' });

    expect(noted).toContain('\n# Keep it short.\n');
    expect(renderTemplate(BARE)).toBe(noted.replace('# Keep it short.\n', ''));
  });

  it('has no line for what the ontology does not say of the file or of the five', () => {
    const { file, answers } = GARDEN;
    const said = renderTemplate({ ...BARE, file, answers });
    const isBare = (line: string): boolean => renderTemplate(BARE).split('\n').includes(line);

    expect(said.split('\n').filter((line) => !isBare(line))).toStrictEqual([
      expect.stringContaining('garden-plans/<name>.md'),
      answers,
    ]);
  });

  it('keeps words of more than one line inside the comment', () => {
    const title = field('title', { definition: 'Its name.\n  In words.' });

    expect(renderTemplate({ ...BARE, fields: [title] })).toContain(
      '\n# Its name. In words.\n# The rule of title.\ntitle:\n',
    );
  });

  it('is refused by the loader, and only for what is empty', async () => {
    const ontology = unwrapOrThrow(readOntology(ontologyFiles));
    const intent = { ...WHY, word: 'Intent' };
    const text = renderTemplate({ ...GARDEN, headings: [intent] });
    const plans = [{ repository: 'alpha', path: 'garden.md', text }];
    const graph = await buildGraph(
      { plans, records: [], main: [], lists: NO_LISTS, repositories: ['alpha'] },
      ontology,
      NO_PLACES,
    );
    const empty = ['title', 'helps', 'soil', 'crop', 'gap', 'at', 'where'];
    const isEmpty = (key: string): unknown => expect.stringContaining(`${key} is left empty`);

    expect(graph).toMatchObject({
      ok: false,
      error: empty.map((key) => ({ key, name: 'bad-value', message: isEmpty(key) })),
    });
  });
});
