/** Proves which words are taken for a pronoun of one known person, and in which files, over a tree in memory. */

import { describe, expect, it } from 'vitest';

import { treeOf } from '../test-helpers/tree.js';
import { checkOnePerson, pronounsIn } from './one-person.js';

const found = (text: string): readonly string[] => pronounsIn({ path: 'a.ttl', text });

describe('pronounsIn', () => {
  it.each([
    ['by itself', 'the text that he agreed to', 'he'],
    ['at the start of a sentence', 'His agreement covers it.', 'His'],
    ['of a woman', 'as she said', 'she'],
    ['before an apostrophe', "he's asked", 'he'],
    ['at the start of a name in camel case', 'plan:hisYes', 'his'],
    ['inside a name in camel case', 'plan:asksHimAgain', 'Him'],
    ['at the end of a name in camel case', 'askHer', 'Her'],
    ['between hyphens', 'without-his-yes', 'his'],
  ])('finds one %s', (_, text, word) => {
    expect(found(text)).toStrictEqual([`  a.ttl:1 says "${word}".`]);
  });

  it('names the line of each', () => {
    expect(found('one\nask him\nhe and his')).toStrictEqual([
      '  a.ttl:2 says "him".',
      '  a.ttl:3 says "he".',
      '  a.ttl:3 says "his".',
    ]);
  });

  it.each([
    'the human engineer, when they agree',
    'This is the history of where it is held here',
    'readHere, theHeading, whichHistory, isThis',
  ])('passes over %s', (text) => {
    expect(found(text)).toStrictEqual([]);
  });
});

const ONTOLOGY = '.agent/ontologies/planning';
const SKILL = '.agent/skills/planning/plan';
const PROGRAM = 'agent-tools/src/plans';

const TREE = {
  [`${ONTOLOGY}/planning.ttl`]: '# The terms.',
  [`${SKILL}/assets/minuteabouts/plans/work.ttl.template`]: '# The time of the agreement.',
  [`${PROGRAM}/print.ts`]: '// What is printed.',
};

const run = async (
  files: Readonly<Record<string, string>>,
): Promise<Awaited<ReturnType<typeof checkOnePerson>>> =>
  checkOnePerson({
    argv: [],
    cwd: '/repo',
    fileSystem: treeOf(
      Object.fromEntries(Object.entries(files).map(([file, text]) => [`/repo/${file}`, text])),
    ),
  });

describe('checkOnePerson', () => {
  it('ends with 0 where every text speaks of the human engineer', async () => {
    expect(await run(TREE)).toMatchObject({ exitCode: 0, errors: [] });
  });

  it.each([
    ['a definition', `${ONTOLOGY}/planning.ttl`],
    ['a message or a comment of a query', `${ONTOLOGY}/queries/rules/agreed.rq`],
    ['a page of the ontology', `${ONTOLOGY}/README.md`],
    ['a template', `${SKILL}/assets/minuteabouts/plans/work.ttl.template`],
    ['the main page of the skill', `${SKILL}/SKILL-CANONICAL.md`],
    ['what the program prints', `${PROGRAM}/print.ts`],
  ])('refuses one in %s, and names its place', async (_, file) => {
    const { exitCode, errors } = await run({ ...TREE, [file]: 'Stop.\nAsk him.' });

    expect(exitCode).toBe(1);
    expect(errors).toContain(`  ${file}:2 says "him".`);
  });

  it.each([
    ['a case', `${ONTOLOGY}/cases/plans/story.md.case`],
    ['an eval', `${SKILL}/evals/README.md`],
    ['a test', `${PROGRAM}/print.unit.test.ts`],
  ])('lets %s speak of a person in its story', async (_, file) => {
    expect(await run({ ...TREE, [file]: 'Ask him.' })).toMatchObject({ exitCode: 0 });
  });

  it('ends with 2 where a folder of the texts is not there', async () => {
    expect(await run({ [`${ONTOLOGY}/planning.ttl`]: '' })).toMatchObject({ exitCode: 2 });
  });
});
