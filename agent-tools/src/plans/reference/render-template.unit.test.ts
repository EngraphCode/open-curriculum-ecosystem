/**
 * Proves the text of a template, letter for letter, from entries that are invented and stand here.
 */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { buildGraph, readOntology } from '../build-graph.js';
import { ontologyFiles } from '../test-helpers/samples.js';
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
  fields: [
    field('title'),
    field('helps', { message: undefined, example: '- <the id of a plan>', many: true }),
    field('beds', {
      many: true,
      part: {
        idMessage: 'Give the bed an `id`, in quotes, such as "#b1".',
        fields: [
          field('soil', { example: 'loam', values: SOILS }),
          field('rows', {
            many: true,
            part: { idMessage: undefined, fields: [field('crop'), field('gap')] },
          }),
        ],
      },
    }),
    field('agreed', { part: { idMessage: undefined, fields: [field('at'), field('where')] } }),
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
# Keep it to one garden.
# A random UUID in lower case, written once, such as \`uuidgen\` gives.
id:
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
  - id: "#b1"
    # What soil means.
    # The rule of soil.
    # \`loam\`: It holds water.
    # \`fine sand\`: It drains.
    # Such as \`loam\`.
    soil:
    # What rows means.
    # The rule of rows.
    rows:
      # What crop means.
      # The rule of crop.
      - crop:
        # What gap means.
        # The rule of gap.
        gap:
# What agreed means.
# The rule of agreed.
agreed:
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
Under it, one paragraph with no labels, about 80 words: the change, then why it matters, then how it will be done, about a sentence each. Write it for somebody who has nothing else open. No section below repeats it.
On a plan that is only named, say of how it will be done only what is known so far.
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
  fields: [],
  headings: [],
};

describe('the text of a template', () => {
  it('has every field with its words above it, then the opening, and then every heading', () => {
    expect(renderTemplate(GARDEN)).toBe(GARDEN_TEXT);
  });

  it('has no line for a note that the tier does not have', () => {
    const noted = renderTemplate({ ...BARE, note: 'Keep it short.' });

    expect(noted).toContain('\n# Keep it short.\n');
    expect(renderTemplate(BARE)).toBe(noted.replace('# Keep it short.\n', ''));
  });

  it('keeps words of more than one line inside the comment', () => {
    const title = field('title', { definition: 'Its name.\n  In words.' });

    expect(renderTemplate({ ...BARE, fields: [title] })).toContain(
      '\n# Its name. In words.\n# The rule of title.\ntitle:\n',
    );
  });

  it('leaves the id of a part empty where its message shows none', () => {
    const beds = field('beds', { many: true, part: { idMessage: 'Give it one.', fields: [] } });

    expect(renderTemplate({ ...BARE, fields: [beds] })).toContain('\nbeds:\n  - id:\n');
  });

  it('is refused by the loader, and only for what is empty', async () => {
    const ontology = unwrapOrThrow(readOntology(ontologyFiles));
    const intent = { ...WHY, word: 'Intent' };
    const text = renderTemplate({ ...GARDEN, headings: [intent] });
    const plans = [{ repository: 'alpha', path: 'garden.md', text }];
    const graph = await buildGraph({ plans, repositories: ['alpha'] }, ontology);
    const empty = ['id', 'title', 'helps', 'soil', 'crop', 'gap', 'at', 'where'];
    const isEmpty = (key: string): unknown => expect.stringContaining(`${key} is left empty`);

    expect(graph).toMatchObject({
      ok: false,
      error: empty.map((key) => ({ key, name: 'bad-value', message: isEmpty(key) })),
    });
  });
});
