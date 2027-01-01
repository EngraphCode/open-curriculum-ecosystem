/**
 * Proves the command that makes and compares the templates, over a tree in memory and an invented
 * ontology of two tiers.
 */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from '../command-result.js';
import { LOADER_WORDS } from '../test-helpers/samples.js';
import { treeOf } from '../test-helpers/tree.js';
import { PLAN, RULE_BASE } from '../vocabulary.js';
import { runReferenceCommand } from './reference-command.js';
import { TEMPLATES_FOLDER } from './template-files.js';

type Tree = Readonly<Record<string, string>>;

const ONTOLOGY = '/repo/.agent/ontologies/planning';
const TERMS = `${ONTOLOGY}/planning.ttl`;
const SHAPES = `${ONTOLOGY}/shapes/tiers.ttl`;
const GARDEN = `${TEMPLATES_FOLDER}/garden-plan.md.template`;
const NOTE = `${TEMPLATES_FOLDER}/note-plan.md.template`;

const PREFIXES = `
@prefix plan: <${PLAN}> .
@prefix rule: <${RULE_BASE}> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix skos: <http://www.w3.org/2004/02/skos/core#> .
`;

const WORDS = {
  ...LOADER_WORDS,
  GardenPlan: `${PLAN}GardenPlan`,
  NotePlan: `${PLAN}NotePlan`,
  title: `${PLAN}title`,
  'Why grow it': `${PLAN}whyGrow`,
};

/** What the ontology says of its one heading. */
interface Heading {
  readonly label?: string;
  readonly definition?: string;
}

const termsWith = ({
  label = 'Why grow it',
  definition = 'Its purpose.',
}: Heading = {}): string => `${PREFIXES}
plan:GardenPlan rdfs:subClassOf plan:Plan .
plan:NotePlan rdfs:subClassOf plan:Plan .
plan:title skos:definition "Its name." .
plan:whyGrow rdfs:label "${label}" ; rdfs:subPropertyOf plan:section ; skos:definition "${definition}" .
`;

const ontology: Tree = {
  [`${ONTOLOGY}/context.jsonld`]: JSON.stringify({ '@context': WORDS }),
  [TERMS]: termsWith(),
  [`${ONTOLOGY}/version.ttl`]: '',
  [`${ONTOLOGY}/borrowed-terms.ttl`]: '',
  [`${ONTOLOGY}/states-meant.ttl`]: '',
  [`${ONTOLOGY}/queries/answers/map.rq`]: '',
  [`${ONTOLOGY}/rules/.DS_Store`]: '',
  [`${ONTOLOGY}/themes.ttl`]: '',
  [SHAPES]: `${PREFIXES}
rule:garden-plan-no-other sh:targetClass plan:GardenPlan ; sh:closed true ;
  sh:ignoredProperties ( plan:title plan:whyGrow ) .
rule:garden-plan-title sh:path plan:title ; sh:maxCount 1 ; sh:message "One name." .
rule:garden-plan-section-why-grow-it sh:path plan:whyGrow ; sh:message "Say why." .
rule:note-plan-no-other sh:targetClass plan:NotePlan ; sh:closed true ;
  sh:ignoredProperties ( plan:title ) .
rule:note-plan-title sh:path plan:title ; sh:maxCount 1 ; sh:message "One name." .
`,
  [`${ONTOLOGY}/queries/rules/.DS_Store`]: '',
};

/** What a run leaves behind, and every file that it wrote, by its whole path. */
interface Run extends CommandResult {
  readonly written: Tree;
}

async function run(files: Tree, links: readonly string[], ...argv: string[]): Promise<Run> {
  const written: Record<string, string> = {};
  const result = await runReferenceCommand({
    argv,
    cwd: '/repo',
    fileSystem: treeOf(files, links),
    writeFile: async (file, text) => {
      written[`/repo/${file}`] = text;
    },
  });
  return { ...result, written };
}

/** The ontology, with the two templates that the command makes of it. */
async function treeWithTemplates(): Promise<Tree> {
  const { written } = await run(ontology, [], '--fix');
  return { ...ontology, ...written };
}

/** The template of a note, as the command makes it. */
const noteOf = (tree: Tree): string => tree[`/repo/${NOTE}`] ?? '';

/** The tree with the template of a note changed. */
async function withNote(change: (text: string) => string): Promise<Tree> {
  const tree = await treeWithTemplates();
  return { ...tree, [`/repo/${NOTE}`]: change(noteOf(tree)) };
}

/** The number of the line that says what a title is, counted from 1. */
const lineOfName = (text: string): number => text.split('\n').indexOf('# Its name.') + 1;
/** The number of the last line, counted from 1. */
const lastLine = (text: string): number => text.trimEnd().split('\n').length;

describe('the comparison of the templates with the ontology', () => {
  const CHANGES = [
    {
      what: 'one letter changed',
      line: lineOfName,
      change: (text: string) => text.replace('Its name', 'Its nane'),
    },
    {
      what: 'one line more at the end',
      line: (text: string) => lastLine(text) + 1,
      change: (text: string) => `${text}More.\n`,
    },
    {
      what: 'no end to its last line',
      line: lastLine,
      change: (text: string) => text.trimEnd(),
    },
    {
      what: 'its last line gone',
      line: lastLine,
      change: (text: string) => text.replace(/-->\n$/u, ''),
    },
  ];

  it.each(CHANGES)(
    'refuses a template with $what, and names the line',
    async ({ line, change }) => {
      const at = line(noteOf(await treeWithTemplates()));
      const { exitCode, errors, written } = await run(await withNote(change), []);

      expect(exitCode).toBe(1);
      expect(errors).toStrictEqual([
        expect.stringContaining(`\`${NOTE}\` differs from the ontology from line ${at}.`),
      ]);
      expect(written).toStrictEqual({});
    },
  );

  it('names every template that is not there, also where their folder is not', async () => {
    const { exitCode, errors } = await run(ontology, []);

    expect(exitCode).toBe(1);
    expect(errors.join(' ')).toContain('pnpm skills:generate');
    expect(errors).toStrictEqual([
      expect.stringContaining(`\`${GARDEN}\` is not there.`),
      expect.stringContaining(`\`${NOTE}\` is not there.`),
    ]);
  });

  it('names each of two templates that are wrong', async () => {
    const tree = await withNote((text) => `${text}\n`);
    const at = lastLine(noteOf(await treeWithTemplates())) + 1;
    const { errors } = await run({ ...tree, [`/repo/${GARDEN}`]: 'Mine.' }, []);

    expect(errors).toStrictEqual([
      expect.stringContaining(`\`${GARDEN}\` differs from the ontology from line 1.`),
      expect.stringContaining(`\`${NOTE}\` differs from the ontology from line ${at}.`),
    ]);
  });

  it('takes the line ends of a Windows checkout for what they are', async () => {
    const { exitCode } = await run(await withNote((text) => text.replaceAll('\n', '\r\n')), []);

    expect(exitCode).toBe(0);
  });
});

const ofType = (type: string): unknown => expect.stringContaining(`\ntype: ${type}\n`);

describe('the making of the templates', () => {
  it('writes one for each tier, and the comparison then passes', async () => {
    const made = await run(ontology, [], '--fix');
    const compared = await run({ ...ontology, ...made.written }, []);

    expect(made).toMatchObject({
      exitCode: 0,
      output: [
        `Wrote \`${GARDEN}\`.`,
        `Wrote \`${NOTE}\`.`,
        expect.stringContaining('pnpm skills:generate'),
      ],
      errors: [],
    });
    expect(made.written).toStrictEqual({
      [`/repo/${GARDEN}`]: ofType('GardenPlan'),
      [`/repo/${NOTE}`]: ofType('NotePlan'),
    });
    expect(compared).toStrictEqual({
      exitCode: 0,
      output: [`The templates are what the ontology says: \`${GARDEN}\`, \`${NOTE}\`.`],
      errors: [],
      written: {},
    });
  });

  it('replaces a template whose words the ontology has changed', async () => {
    const changed = {
      ...(await treeWithTemplates()),
      [TERMS]: termsWith().replace('Its name.', 'What it is called.'),
    };
    const at = lineOfName(noteOf(changed));
    const before = await run(changed, []);
    const { written } = await run(changed, [], '--fix');
    const after = await run({ ...changed, ...written }, []);

    expect(before).toMatchObject({
      exitCode: 1,
      errors: [
        expect.stringContaining(`\`${GARDEN}\` differs from the ontology from line ${at}.`),
        expect.stringContaining(`\`${NOTE}\` differs from the ontology from line ${at}.`),
      ],
    });
    expect(after.exitCode).toBe(0);
  });

  it('writes the line ends of a Windows checkout of the ontology as plain ones', async () => {
    const definition = String.raw`From bed\r\nto table.`;
    const windows = { ...ontology, [TERMS]: termsWith({ definition }) };
    const { written } = await run(windows, [], '--fix');

    expect(await run({ ...windows, ...written }, [])).toMatchObject({ exitCode: 0 });
  });

  it('leaves alone what is no template, and names it', async () => {
    const mine = { [`/repo/${TEMPLATES_FOLDER}/mine.txt`]: 'Mine.' };
    const macOS = { [`/repo/${TEMPLATES_FOLDER}/.DS_Store`]: '' };
    const { exitCode, output } = await run(
      { ...(await treeWithTemplates()), ...mine, ...macOS },
      [],
    );

    expect(exitCode).toBe(0);
    expect(output.at(-1)).toBe(`Left alone, being no template: \`${TEMPLATES_FOLDER}/mine.txt\`.`);
  });

  it.each([[], ['--fix']])('refuses a template that no tier has: %s', async (...argv) => {
    const old = { [`/repo/${TEMPLATES_FOLDER}/old-plan.md`]: 'Old.' };
    const { exitCode, errors } = await run({ ...(await treeWithTemplates()), ...old }, [], ...argv);

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([
      `\`${TEMPLATES_FOLDER}/old-plan.md\` is the template of no tier, and an author would copy it. Take it out.`,
    ]);
  });

  it('names the file that could not be written, and goes no further', async () => {
    const result = await runReferenceCommand({
      argv: ['--fix'],
      cwd: '/repo',
      fileSystem: treeOf(ontology),
      writeFile: async () => {
        throw new Error('The disk is full.');
      },
    });

    expect(result).toStrictEqual({
      exitCode: 2,
      output: [],
      errors: [`unwritable: \`${GARDEN}\` could not be written: The disk is full.`],
    });
  });

  it.each([
    { what: 'the folder holds', link: `/repo/${NOTE}` },
    { what: 'the folder is', link: `/repo/${TEMPLATES_FOLDER}` },
  ])('writes nothing where $what a link', async ({ link }) => {
    const { exitCode, errors, written } = await run(ontology, [link], '--fix');

    expect(exitCode).toBe(2);
    expect(errors).toStrictEqual([expect.stringContaining('is a symbolic link')]);
    expect(written).toStrictEqual({});
  });
});

describe('what the command refuses to make', () => {
  const WRONG = [
    {
      what: 'nothing, since there is no tier',
      says: 'no-tier: ',
      change: { [TERMS]: PREFIXES },
    },
    {
      what: 'a template whose field has no definition',
      says: 'template-gap: garden-plan: plan:title lacks a definition.',
      change: { [TERMS]: termsWith().replace('skos:definition "Its name."', 'a plan:Field') },
    },
    {
      what: 'a page whose words would end their comment',
      says: `unsound-template: \`${GARDEN}\`: the words of the heading "Why grow it" hold -->`,
      change: { [TERMS]: termsWith({ definition: 'From bed --> table.' }) },
    },
    {
      what: 'a heading that has no label, and so is unknown to the loader',
      says: `unsound-template: \`${GARDEN}\`: No plan has the heading "Why grow it".`,
      change: { [TERMS]: termsWith().replace('rdfs:label "Why grow it" ; ', '') },
    },
    {
      what: 'a heading whose label is not its word in the context',
      says: `unsound-template: \`${GARDEN}\`: The context cannot be used. It has no term for "Why it grows".`,
      change: { [TERMS]: termsWith({ label: 'Why it grows' }) },
    },
  ];

  it.each(WRONG)('is $what, and nothing is written', async ({ says, change }) => {
    const { exitCode, errors, written } = await run({ ...ontology, ...change }, [], '--fix');

    expect(exitCode).toBe(2);
    expect(errors[0]).toContain(says);
    expect(written).toStrictEqual({});
  });

  it('is refused in the comparison too', async () => {
    const tree = { ...(await treeWithTemplates()), [TERMS]: termsWith({ label: 'Why it grows' }) };

    expect(await run(tree, [])).toMatchObject({ exitCode: 2 });
  });
});

describe('the flags', () => {
  it('are refused where one is not known, with how the command is run', async () => {
    const { exitCode, errors, written } = await run(ontology, [], '--fixx');

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/--fixx[^]*Usage: /u);
    expect(written).toStrictEqual({});
  });
});
