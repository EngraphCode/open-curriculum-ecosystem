/**
 * Proves what is read from an ontology for the template of each tier, and that each gap in one is
 * refused by name. The ontologies are invented and stand here as text: no test reads a file.
 */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import { map, ok, unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology, type PlanningOntology } from '../build-graph.js';
import { PLAN, RULE_BASE } from '../vocabulary.js';
import { templateEntries } from './template-entries.js';

const PREFIXES = `
@prefix owl: <http://www.w3.org/2002/07/owl#> .
@prefix plan: <${PLAN}> .
@prefix rule: <${RULE_BASE}> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix skos: <http://www.w3.org/2004/02/skos/core#> .
`;

/** An ontology, from the statements of its terms and of its shapes, and the words of its context. */
function ontologyOf(terms: string, shapes: string, words: object): PlanningOntology {
  return unwrapOrThrow(
    readOntology({
      context: { path: 'context.jsonld', text: JSON.stringify({ '@context': words }) },
      terms: [{ path: 'terms.ttl', text: `${PREFIXES}${terms}` }],
      themes: [],
      answerQueries: [],
      shapes: [{ path: 'shapes.ttl', text: `${PREFIXES}${shapes}` }],
      ruleQueries: [],
      versioned: [],
    }),
  );
}

const GARDEN_TERMS = `
plan:GardenPlan rdfs:subClassOf plan:Plan ; skos:scopeNote "Keep it to one garden."@en ;
  plan:filePattern "^garden-plans/[^/]+[.](md|ttl)$" ; plan:ownAnswers "What this garden adds." ;
  plan:maxLines 20 ; plan:maxCharacters 1200 ; plan:maxFrontMatter 900 .
plan:waterBy skos:definition "Who waters it."@en ; rdfs:range plan:Person .
plan:hasBed skos:definition "A bed of the garden."@en ;
  rdfs:subPropertyOf plan:holds ; rdfs:range plan:Bed .
plan:bedPlace skos:definition "Where the bed is."@en .
plan:soil skos:definition "What the bed is filled with."@en .
plan:place skos:definition "The turn of the plan."@en .
plan:jobs skos:definition "What is done."@en ;
  rdfs:subPropertyOf plan:holds ; rdfs:range plan:Job .
plan:action skos:definition "What is done in one job."@en .
plan:helps skos:definition "The plans that it helps."@en ; skos:example "- <the id of a plan>" .
plan:after skos:definition "The plan that it follows."@en ; skos:example "<the id of a plan>" .
plan:whyGrow skos:definition "What the garden is for."@en ; rdfs:subPropertyOf plan:section .
`;

const GARDEN_SHAPES = `
rule:garden-plan-no-other sh:targetClass plan:GardenPlan ; sh:closed true ;
  sh:ignoredProperties ( rdf:type plan:readFrom plan:lineCount plan:characterCount
    plan:pageHeading plan:summary
    plan:waterBy plan:hasBed plan:whyGrow plan:place plan:jobs plan:helps plan:after ) .
rule:garden-plan-water-by sh:message "One name." ;
  sh:or ( [ sh:path plan:helps ] [ sh:node [ sh:property [ sh:path plan:waterBy ; sh:maxCount 1 ] ] ] ) .
rule:garden-plan-beds sh:path plan:hasBed ; sh:minCount 1 ; sh:message "At least one bed." .
rule:garden-plan-place sh:path plan:place ; sh:maxCount 1 ; sh:message "One number." .
rule:garden-plan-jobs sh:path plan:jobs ; sh:message "One job at least." .
rule:garden-plan-section-why-grow-it sh:path plan:whyGrow ; sh:message "Say why." .

rule:bed-no-other sh:targetClass plan:Bed ; sh:closed true ;
  sh:ignoredProperties ( plan:soil plan:bedPlace ) .
rule:bed-place sh:path plan:bedPlace ; sh:maxCount 1 ; sh:message "One place." .
rule:bed-soil sh:path plan:soil ; sh:message "Each soil in it." .

rule:job-no-other sh:targetClass plan:Job ; sh:closed true ; sh:ignoredProperties ( plan:action ) .
rule:job-action sh:path plan:action ; sh:maxCount 1 ; sh:message "One action." .
`;

const GARDEN_WORDS = {
  id: '@id',
  GardenPlan: `${PLAN}GardenPlan`,
  after: { '@id': `${PLAN}after`, '@type': '@id' },
  beds: {
    '@id': `${PLAN}hasBed`,
    '@context': { place: `${PLAN}bedPlace`, soil: `${PLAN}soil` },
  },
  helps: { '@id': `${PLAN}helps`, '@type': '@id' },
  jobs: { '@id': `${PLAN}jobs`, '@context': { action: `${PLAN}action` } },
  place: `${PLAN}place`,
  water_by: `${PLAN}waterBy`,
  'Why grow it': `${PLAN}whyGrow`,
};

const TITLE_TERMS = `
plan:NotePlan rdfs:subClassOf plan:Plan .
plan:title skos:definition "Its name."@en .
`;
const TITLE_LIST = `
rule:note-plan-no-other sh:targetClass plan:NotePlan ; sh:closed true ;
  sh:ignoredProperties ( plan:title ) .
`;
const TITLE_RULE = 'rule:note-plan-title sh:path plan:title ; sh:message "One name." .';
const TITLE_WORDS = { NotePlan: `${PLAN}NotePlan`, title: `${PLAN}title` };

/** An ontology of one tier with one field, `mood`, which takes a value of a closed list. */
function moodOntology(values: string, words: object): PlanningOntology {
  return ontologyOf(
    `plan:NotePlan rdfs:subClassOf plan:Plan .
     plan:mood skos:definition "How it reads."@en .
     ${values}`,
    `rule:note-plan-no-other sh:targetClass plan:NotePlan ; sh:closed true ;
       sh:ignoredProperties ( plan:mood ) .
     rule:note-plan-mood sh:message "One mood." ;
       sh:node [ sh:property [ sh:path plan:mood ; sh:maxCount 1 ; sh:class plan:Mood ] ] .`,
    {
      NotePlan: `${PLAN}NotePlan`,
      mood: { '@id': `${PLAN}mood`, '@type': '@vocab', '@context': words },
    },
  );
}

const MOOD_WORDS = { glad: `${PLAN}pleased`, calm: `${PLAN}calm` };
const CALM = 'plan:calm a plan:Mood ; skos:definition "It soothes."@en .';

/** Each gap by its name, with an ontology of one tier that has no other. */
const GAPS = [
  {
    lacks: 'a definition',
    term: 'title',
    ontology: ontologyOf(
      'plan:NotePlan rdfs:subClassOf plan:Plan .',
      `${TITLE_LIST}${TITLE_RULE}`,
      TITLE_WORDS,
    ),
  },
  {
    lacks: 'a spelling',
    term: 'title',
    ontology: ontologyOf(TITLE_TERMS, `${TITLE_LIST}${TITLE_RULE}`, {
      NotePlan: `${PLAN}NotePlan`,
      author: { '@id': `${PLAN}author`, '@context': { title: `${PLAN}title` } },
    }),
  },
  {
    lacks: 'a spelling',
    term: 'NotePlan',
    ontology: ontologyOf(TITLE_TERMS, `${TITLE_LIST}${TITLE_RULE}`, { title: `${PLAN}title` }),
  },
  {
    lacks: 'a closed shape',
    term: 'NotePlan',
    ontology: ontologyOf(TITLE_TERMS, TITLE_RULE, TITLE_WORDS),
  },
  {
    lacks: 'a message in its rule',
    term: 'title',
    ontology: ontologyOf(
      TITLE_TERMS,
      `${TITLE_LIST}rule:note-plan-title sh:path plan:title .`,
      TITLE_WORDS,
    ),
  },
  {
    lacks: 'a rule or an example',
    term: 'title',
    ontology: ontologyOf(TITLE_TERMS, TITLE_LIST, TITLE_WORDS),
  },
  {
    lacks: 'a definition',
    term: 'pleased',
    ontology: moodOntology(`${CALM} plan:pleased a plan:Mood .`, MOOD_WORDS),
  },
  {
    lacks: 'a spelling',
    term: 'pleased',
    ontology: moodOntology(
      `${CALM} plan:pleased a plan:Mood ; skos:definition "It pleases."@en .`,
      { calm: `${PLAN}calm` },
    ),
  },
];

/** What is said twice, each in statements that are added to an ontology without a gap. */
const DOUBLED = [
  {
    term: 'plan:title',
    doubled: 'definition',
    added: 'plan:title skos:definition "Its label."@en .',
  },
  { term: 'plan:title', doubled: 'example', added: 'plan:title skos:example "Peas" , "Beans" .' },
  {
    term: 'note-plan-title',
    doubled: 'message',
    added: 'rule:note-plan-title sh:message "A name." .',
  },
  {
    term: 'plan:NotePlan',
    doubled: 'scopeNote',
    added: 'plan:NotePlan skos:scopeNote "Short." , "Brief." .',
  },
];

/** What is said with no words, each in an ontology that says it so. */
const BLANK = [
  {
    term: 'plan:title',
    blank: 'definition',
    terms: TITLE_TERMS.replace('"Its name."@en', '""'),
    rule: TITLE_RULE,
  },
  {
    term: 'plan:title',
    blank: 'example',
    terms: `${TITLE_TERMS} plan:title skos:example "  " .`,
    rule: TITLE_RULE,
  },
  {
    term: 'note-plan-title',
    blank: 'message',
    terms: TITLE_TERMS,
    rule: TITLE_RULE.replace('"One name."', String.raw`" \n "`),
  },
  {
    term: 'plan:NotePlan',
    blank: 'scopeNote',
    terms: `${TITLE_TERMS} plan:NotePlan skos:scopeNote " " .`,
    rule: TITLE_RULE,
  },
];

/** The shapes of a tier that has one field, `jobs`. */
const jobsOnly = (type: string, name: string): string => `
      rule:${name}-no-other sh:targetClass plan:${type} ; sh:closed true ;
        sh:ignoredProperties ( plan:jobs ) .
      rule:${name}-jobs sh:path plan:jobs ; sh:message "One job at least." .`;

/** The fields of that tier, with what is said of the `action` of a job. */
const jobsWith = (message: string): object => ({
  fields: [{ word: 'jobs', part: { fields: [{ word: 'action', message }] } }],
});

/** The fields of that tier, with the values that are offered for the `mood` of a job. */
const moodsWith = (message: string, values: readonly object[]): object => ({
  fields: [{ word: 'jobs', part: { fields: [{ word: 'mood', message, values }] } }],
});

describe('the entries of a template', () => {
  it('are the fields and the headings of a tier in the order of its closed list', () => {
    const garden = ontologyOf(GARDEN_TERMS, GARDEN_SHAPES, GARDEN_WORDS);
    const none = { message: undefined, example: undefined, values: [], part: undefined };

    expect(map(templateEntries(garden), ({ tiers }) => tiers)).toStrictEqual(
      ok([
        {
          type: 'GardenPlan',
          name: 'garden-plan',
          note: 'Keep it to one garden.',
          file: 'garden-plans/<name>.ttl',
          answers: 'What this garden adds.',
          limits: { lines: 20, characters: 1200, frontMatter: 900 },
          fields: [
            {
              ...none,
              term: `${PLAN}waterBy`,
              word: 'water_by',
              definition: 'Who waters it.',
              message: 'One name.',
            },
            {
              ...none,
              term: `${PLAN}hasBed`,
              word: 'beds',
              definition: 'A bed of the garden.',
              message: 'At least one bed.',
              part: {
                fields: [
                  {
                    ...none,
                    term: `${PLAN}soil`,
                    word: 'soil',
                    definition: 'What the bed is filled with.',
                    message: 'Each soil in it.',
                  },
                  {
                    ...none,
                    term: `${PLAN}bedPlace`,
                    word: 'place',
                    definition: 'Where the bed is.',
                    message: 'One place.',
                  },
                ],
              },
            },
            {
              ...none,
              term: `${PLAN}place`,
              word: 'place',
              definition: 'The turn of the plan.',
              message: 'One number.',
            },
            {
              ...none,
              term: `${PLAN}jobs`,
              word: 'jobs',
              definition: 'What is done.',
              message: 'One job at least.',
              part: {
                fields: [
                  {
                    ...none,
                    term: `${PLAN}action`,
                    word: 'action',
                    definition: 'What is done in one job.',
                    message: 'One action.',
                  },
                ],
              },
            },
            {
              ...none,
              term: `${PLAN}helps`,
              word: 'helps',
              definition: 'The plans that it helps.',
              example: '- <the id of a plan>',
            },
            {
              ...none,
              term: `${PLAN}after`,
              word: 'after',
              definition: 'The plan that it follows.',
              example: '<the id of a plan>',
            },
          ],
          headings: [
            {
              term: `${PLAN}whyGrow`,
              word: 'Why grow it',
              definition: 'What the garden is for.',
              message: 'Say why.',
              example: undefined,
            },
          ],
        },
      ]),
    );
  });

  it('say of a part, in the tier that has a rule of its own for it, what that rule says', () => {
    const ontology = ontologyOf(
      `plan:ParkPlan rdfs:subClassOf plan:Plan . plan:YardPlan rdfs:subClassOf plan:Plan .
       plan:jobs skos:definition "What is done."@en ;
         rdfs:subPropertyOf plan:holds ; rdfs:range plan:Job .
       plan:action skos:definition "What is done in one job."@en .`,
      `${jobsOnly('ParkPlan', 'park-plan')}${jobsOnly('YardPlan', 'yard-plan')}
       rule:job-no-other sh:targetClass plan:Job ; sh:closed true ;
         sh:ignoredProperties ( plan:action ) .
       rule:job-action sh:path plan:action ; sh:maxCount 1 ; sh:message "One action." .
       rule:park-plan-job-action sh:path plan:jobs ; sh:message "One action, in the open." .`,
      { ...GARDEN_WORDS, ParkPlan: `${PLAN}ParkPlan`, YardPlan: `${PLAN}YardPlan` },
    );

    expect(templateEntries(ontology)).toMatchObject({
      value: {
        tiers: [
          { type: 'ParkPlan', ...jobsWith('One action, in the open.') },
          { type: 'YardPlan', ...jobsWith('One action.') },
        ],
      },
    });
  });

  it('offer in a part only the values that the rule of the tier itself allows', () => {
    const ontology = ontologyOf(
      `plan:ParkPlan rdfs:subClassOf plan:Plan . plan:YardPlan rdfs:subClassOf plan:Plan .
       plan:jobs skos:definition "What is done."@en ;
         rdfs:subPropertyOf plan:holds ; rdfs:range plan:Job .
       plan:mood skos:definition "How it is done."@en .
       ${CALM} plan:pleased a plan:Mood ; skos:definition "It pleases."@en .`,
      `${jobsOnly('ParkPlan', 'park-plan')}${jobsOnly('YardPlan', 'yard-plan')}
       rule:job-no-other sh:targetClass plan:Job ; sh:closed true ;
         sh:ignoredProperties ( plan:mood ) .
       rule:job-mood sh:path plan:mood ; sh:maxCount 1 ; sh:class plan:Mood ; sh:message "One mood." .
       rule:park-plan-job-mood sh:path ( plan:jobs plan:mood ) ; sh:in ( plan:calm ) ;
         sh:message "A calm one." .`,
      {
        ParkPlan: `${PLAN}ParkPlan`,
        YardPlan: `${PLAN}YardPlan`,
        jobs: {
          '@id': `${PLAN}jobs`,
          '@context': {
            mood: { '@id': `${PLAN}mood`, '@type': '@vocab', '@context': MOOD_WORDS },
          },
        },
      },
    );
    const calm = { word: 'calm', definition: 'It soothes.' };
    const glad = { word: 'glad', definition: 'It pleases.' };

    expect(templateEntries(ontology)).toMatchObject({
      value: {
        tiers: [
          { type: 'ParkPlan', ...moodsWith('A calm one.', [calm]) },
          { type: 'YardPlan', ...moodsWith('One mood.', [glad, calm]) },
        ],
      },
    });
  });

  it('have the values of a closed list, in the order of their words in the context', () => {
    const pleased = 'plan:pleased a plan:Mood ; skos:definition "It pleases."@en .';

    expect(templateEntries(moodOntology(`${CALM}${pleased}`, MOOD_WORDS))).toMatchObject({
      value: {
        tiers: [
          {
            fields: [
              {
                word: 'mood',
                values: [
                  { word: 'glad', definition: 'It pleases.' },
                  { word: 'calm', definition: 'It soothes.' },
                ],
              },
            ],
          },
        ],
      },
    });
  });

  it('come with what every term and every class is', () => {
    const garden = ontologyOf(
      `${GARDEN_TERMS} plan:Bed skos:definition "A piece of ground."@en .`,
      GARDEN_SHAPES,
      GARDEN_WORDS,
    );

    const said = map(templateEntries(garden), ({ definitions }) =>
      ['Bed', 'soil'].map((name) => definitions.get(PLAN + name)),
    );

    expect(said).toStrictEqual(ok(['A piece of ground.', 'What the bed is filled with.']));
  });

  it.each(GAPS)('are refused where $term lacks $lacks', ({ ontology, term, lacks }) => {
    const entries = templateEntries(ontology);

    expect(entries).toMatchObject({ ok: false, error: [{ term: `plan:${term}`, lacks }] });
    expect(entries).toHaveProperty('error.length', 1);
    expect(entries).toHaveProperty('error.0.message', expect.stringContaining(`plan:${term}`));
  });

  it('are refused with every gap, also one inside a field', () => {
    const garden = ontologyOf(
      GARDEN_TERMS.replace('skos:definition "What the bed is filled with."@en', 'a rdf:Property'),
      GARDEN_SHAPES.replace('; sh:message "One job at least."', ''),
      GARDEN_WORDS,
    );

    expect(templateEntries(garden)).toMatchObject({
      ok: false,
      error: [
        { within: 'bed', term: 'plan:soil', lacks: 'a definition' },
        { within: 'garden-plan', term: 'plan:jobs', lacks: 'a message in its rule' },
      ],
    });
  });

  it('are refused once for a gap in a part that two tiers have', () => {
    const garden = ontologyOf(
      `${GARDEN_TERMS.replace('skos:definition "What the bed is filled with."@en', 'a rdf:Property')}
        plan:ParkPlan rdfs:subClassOf plan:Plan .`,
      `${GARDEN_SHAPES}
        rule:park-plan-no-other sh:targetClass plan:ParkPlan ; sh:closed true ;
          sh:ignoredProperties ( plan:hasBed ) .
        rule:park-plan-beds sh:path plan:hasBed ; sh:message "At least one bed." .`,
      { ...GARDEN_WORDS, ParkPlan: `${PLAN}ParkPlan` },
    );

    expect(templateEntries(garden)).toMatchObject({
      ok: false,
      error: [{ within: 'bed', term: 'plan:soil', lacks: 'a definition' }],
    });
  });

  it.each(DOUBLED)('are refused where $term has more than one $doubled', (twice) => {
    const { term, doubled, added } = twice;
    const shapes = `${TITLE_LIST}${TITLE_RULE}${added}`;
    const entries = templateEntries(ontologyOf(TITLE_TERMS, shapes, TITLE_WORDS));

    expect(entries).toMatchObject({
      ok: false,
      error: [{ name: 'doubled-answer', term, message: `${term} has more than one ${doubled}.` }],
    });
  });

  it.each(BLANK)('are refused where the $blank of $term has no words', (said) => {
    const { term, blank, terms, rule } = said;
    const entries = templateEntries(ontologyOf(terms, `${TITLE_LIST}${rule}`, TITLE_WORDS));

    expect(entries).toMatchObject({
      ok: false,
      error: [{ name: 'blank-answer', term, message: `The ${blank} of ${term} has no words.` }],
    });
  });

  it('are refused where the engine cannot hold the ontology', () => {
    const garden = ontologyOf(GARDEN_TERMS, GARDEN_SHAPES, GARDEN_WORDS);
    const unheld = quad(
      namedNode('https://example.org/a b'),
      namedNode(`${PLAN}title`),
      literal(''),
    );

    expect(templateEntries({ ...garden, terms: [...garden.terms, unheld] })).toMatchObject({
      ok: false,
      error: [{ name: 'bad-term' }],
    });
  });

  it.each(['{', '[]', '{}'])('are refused where the text holds no context: %s', (context) => {
    const garden = ontologyOf(GARDEN_TERMS, GARDEN_SHAPES, GARDEN_WORDS);

    expect(templateEntries({ ...garden, context })).toMatchObject({
      ok: false,
      error: [{ name: 'bad-context' }],
    });
  });
});
