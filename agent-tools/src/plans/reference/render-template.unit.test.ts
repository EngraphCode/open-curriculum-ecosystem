/**
 * Proves the text of a template, letter for letter, from entries and a plan that are invented and stand here.
 */

import { describe, expect, it } from 'vitest';

import { PLAN } from '../vocabulary.js';
import { renderTemplate } from './render-template.js';
import type { FieldEntry, TemplateEntry, TierEntries } from './template-entries.js';

/** A field that has nothing inside it, but for what is given. */
function field(name: string, given: Partial<FieldEntry> = {}): FieldEntry {
  return {
    term: PLAN + name,
    word: name,
    definition: `What ${name} means.`,
    message: `The rule of ${name}.`,
    example: undefined,
    values: [],
    part: undefined,
    ...given,
  };
}

function heading(name: string, word: string): TemplateEntry {
  return {
    term: PLAN + name,
    word,
    definition: `What ${name} means.`,
    message: undefined,
    example: undefined,
  };
}

const SOILS = [
  { term: `${PLAN}loam`, word: 'loam', definition: 'It holds water.' },
  { term: `${PLAN}fineSand`, word: 'fine sand', definition: 'It drains.' },
];

const GARDEN: TierEntries = {
  type: 'GardenPlan',
  name: 'garden-plan',
  note: 'Keep it to one garden.',
  file: 'garden-plans/<name>.ttl',
  answers: 'The five say what this garden adds.',
  limits: { lines: 20, characters: 12000, frontMatter: 900 },
  fields: [
    field('title', { definition: 'Its name.\n  In words.' }),
    field('hasBed', {
      word: 'beds',
      part: { fields: [field('soil', { values: SOILS }), field('gap', { example: '30' })] },
    }),
    field('helps', {
      example: '- plan: ...',
      part: { fields: [field('toPlan', { word: 'plan' })] },
    }),
  ],
  headings: [heading('whyGrow', 'Why grow it'), heading('whoGains', 'Who gains')],
};

const DEFINITIONS = new Map([
  [`${PLAN}GardenPlan`, 'A plan of a garden.'],
  [`${PLAN}Entry`, 'One statement.'],
  [`${PLAN}place`, 'Its turn.'],
  [`${PLAN}who`, 'Somebody who gains.'],
]);

const PREFIXES = `@prefix : <https://example.org/oce/planning/> .
@prefix p: <${PLAN}> .`;

const PLAIN = `${PREFIXES}

:garden
  a p:GardenPlan ;
  p:title "Beans; and peas, too." ;
  p:hasBed :bed-1,
    :bed-2 ;
  p:hasGain :gain .

:bed-1
  p:place 1 ;
  p:soil p:loam .

:bed-2
  p:place 2 ;
  p:soil p:fineSand .

:summary
  a p:Entry ;
  p:text "Beans grow here." ;
  p:entryOf :garden ;
  p:ofField p:summary .

:why-1
  a p:Entry ;
  p:text "They taste good." ;
  p:entryOf :garden ;
  p:ofField p:whyGrow .

:why-2
  a p:Entry ;
  p:text "They are cheap." ;
  p:entryOf :garden ;
  p:ofField p:whyGrow .

:gain
  p:who "A cook" .
`;

/** What stands under the head of the template, which is the same for every tier. */
const BODY = `${PREFIXES}

:garden
  # p:GardenPlan: A plan of a garden.
  a p:GardenPlan ;
  # p:title: Its name. In words.
  # The rule of title.
  p:title "Beans; and peas, too." ;
  # p:hasBed (\`beds\`): What hasBed means.
  # The rule of hasBed.
  p:hasBed :bed-1,
    :bed-2 ;
  # p:whoGains (\`Who gains\`): What whoGains means.
  p:hasGain :gain .

:bed-1
  # p:place: Its turn.
  p:place 1 ;
  # p:soil: What soil means.
  # The rule of soil.
  # \`p:loam\`: It holds water.
  # \`p:fineSand\`: It drains.
  p:soil p:loam .

:bed-2
  p:place 2 ;
  p:soil p:fineSand .

# p:summary: about 80 words in all: the change, then how it will be done. Why it matters stands in \`p:why\`. Write it for somebody who has nothing else open. Nothing below repeats it.
# Something that matters and is not known is an open question. It stands once, in the delivery plan or the strategic plan that it holds up, and begins \`Open, for the owner:\`, or says who else answers it. Its entry has \`p:readAs p:asOpenQuestion\`.
# The five say what this garden adds.
:summary
  # p:Entry: One statement.
  a p:Entry ;
  p:text "Beans grow here." ;
  p:entryOf :garden ;
  p:ofField p:summary .

# p:whyGrow (\`Why grow it\`): What whyGrow means.
:why-1
  a p:Entry ;
  p:text "They taste good." ;
  p:entryOf :garden ;
  p:ofField p:whyGrow .

:why-2
  a p:Entry ;
  p:text "They are cheap." ;
  p:entryOf :garden ;
  p:ofField p:whyGrow .

:gain
  # p:who: Somebody who gains.
  p:who "A cook" .

# What this example has no use for:
# p:hasBed p:gap: What gap means.
# The rule of gap.
# Such as \`30\`.
# p:helps: What helps means.
# The rule of helps.
# p:helps p:toPlan (\`plan\`): What toPlan means.
# The rule of toPlan.
`;

const render = (tier: TierEntries, text = PLAIN): string => renderTemplate(tier, DEFINITIONS, text);

/** The part of a template above its prefixes. */
const headOf = (tier: TierEntries): string => render(tier).split('\n\n')[0] ?? '';

describe('the text of a template', () => {
  it('has the words of each field over its first use, and at the end those of each field that is not used', () => {
    expect(render(GARDEN).slice(headOf(GARDEN).length + 2)).toBe(BODY);
  });

  it('is the same when it is made again from itself', () => {
    expect(render(GARDEN, render(GARDEN))).toBe(render(GARDEN));
  });

  it('puts the words of the ontology in the place of a comment that was changed by hand', () => {
    const changed = render(GARDEN).replace('It holds water.', 'It is brown.');

    expect(render(GARDEN, changed)).toBe(render(GARDEN));
  });

  it('says at its head how long the plan may be, where it lies, and the note of its tier', () => {
    const head = headOf(GARDEN);
    const bare = headOf({ ...GARDEN, limits: undefined, file: undefined, note: undefined });

    expect(head.split('\n').filter((line) => !bare.split('\n').includes(line))).toStrictEqual([
      expect.stringContaining('20 lines and 12,000 characters'),
      expect.stringContaining('garden-plans/<name>.ttl'),
      '# Keep it to one garden.',
    ]);
  });

  it.each([
    { type: 'Vision', says: 'what the repository holds', isAbove: true },
    { type: 'Initiative', says: 'the change, then how', isAbove: true },
    { type: 'WorkPlan', says: 'the change, then how', isAbove: false },
  ])('says of the summary what holds for its own level: $type', ({ type, says, isAbove }) => {
    const text = render({ ...GARDEN, type }, PLAIN.replace('a p:GardenPlan', `a p:${type}`));

    expect(text).toContain(`# p:summary: about 80 words in all: ${says}`);
    expect(text.includes('Until there is such a plan')).toBe(isAbove);
  });
});
