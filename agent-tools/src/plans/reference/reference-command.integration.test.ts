/**
 * Proves the command that holds the templates to the ontology, over a tree in memory and an invented
 * ontology of two tiers.
 */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from '../command-result.js';
import { LOADER_WORDS } from '../test-helpers/samples.js';
import { treeOf } from '../test-helpers/tree.js';
import { PLAN, PLAN_BASE, RULE_BASE, VERSION_BASE } from '../vocabulary.js';
import { runReferenceCommand } from './reference-command.js';
import { ASSETS_FOLDER, PROJECT, PROJECT_FOLDER } from './template-files.js';

type Tree = Readonly<Record<string, string>>;

const ONTOLOGY = '/repo/.agent/ontologies/planning';
const TERMS = `${ONTOLOGY}/planning.ttl`;
const SHAPES = `${ONTOLOGY}/shapes/tiers.ttl`;
const GARDEN = `${PROJECT_FOLDER}/plans/garden.ttl.template`;
const NOTE = `${PROJECT_FOLDER}/plans/notes/note.ttl.template`;

const PREFIXES = `
@prefix plan: <${PLAN}> .
@prefix rule: <${RULE_BASE}> .
@prefix rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
@prefix sh: <http://www.w3.org/ns/shacl#> .
@prefix skos: <http://www.w3.org/2004/02/skos/core#> .
`;

/** The terms in which the program says what it found out, each of which an ontology must have. */
const FOUND_TERMS = [
  'readsRepository',
  'readsPlansIn',
  'readsFilesOf',
  'RepositoryList',
  'listOf',
  'readWith',
  'MarkOfPart',
  'markOf',
  'textMark',
  'agreementMark',
  'outlineMark',
];

/** The terms in which it says what it found out about a place that a plan names. */
const PLACE_TERMS = ['Place', 'placeName', 'placeKey', 'foundAs', 'holdsPlanNotRead'];

/** What the program adds to each plan that it reads, which a closed level must allow. */
const COUNTED = `plan:summary plan:pageHeading plan:lineCount plan:characterCount plan:frontMatterCount
  plan:frontMatterCommentCount plan:tickedBoxCount plan:idBefore plan:readFrom plan:filePath`;

const WORDS = {
  ...LOADER_WORDS,
  GardenPlan: `${PLAN}GardenPlan`,
  NotePlan: `${PLAN}NotePlan`,
  version: { '@id': `${PLAN}hasVersion`, '@type': '@id', '@context': { '@base': VERSION_BASE } },
  title: `${PLAN}title`,
};

const ontology: Tree = {
  [`${ONTOLOGY}/context.jsonld`]: JSON.stringify({ '@context': WORDS }),
  [TERMS]: `${PREFIXES}
plan:GardenPlan rdfs:subClassOf plan:Plan .
plan:NotePlan rdfs:subClassOf plan:Plan .
plan:title skos:definition "Its name." .
plan:hasVersion skos:definition "Its version." .
${FOUND_TERMS.map((name) => `plan:${name} a rdfs:Resource .`).join('\n')}
`,
  [`${ONTOLOGY}/version.ttl`]: '',
  [`${ONTOLOGY}/borrowed-terms.ttl`]: '',
  [`${ONTOLOGY}/states-meant.ttl`]: '',
  [`${ONTOLOGY}/queries/answers/map.rq`]: '',
  [`${ONTOLOGY}/rules/.DS_Store`]: '',
  [`${ONTOLOGY}/themes.ttl`]: '',
  [SHAPES]: `${PREFIXES}
rule:garden-plan-no-other a sh:NodeShape ; sh:targetClass plan:GardenPlan ; sh:closed true ;
  sh:ignoredProperties ( rdf:type plan:title plan:hasVersion ${COUNTED} ) ;
  sh:severity sh:Violation ; sh:message "No other term." .
rule:note-plan-no-other a sh:NodeShape ; sh:targetClass plan:NotePlan ; sh:closed true ;
  sh:ignoredProperties ( rdf:type plan:title plan:hasVersion ${COUNTED} ) ;
  sh:severity sh:Violation ; sh:message "No other term." .
rule:plan-version a sh:PropertyShape ; sh:targetClass plan:GardenPlan , plan:NotePlan ;
  sh:path plan:hasVersion ; sh:minCount 1 ; sh:severity sh:Violation ; sh:message "One version." .
rule:plan-title a sh:NodeShape ; sh:targetClass plan:GardenPlan , plan:NotePlan ;
  sh:node [ sh:property [ sh:path plan:title ; sh:pattern "^.{1,20}$" ] ] ;
  sh:severity sh:Violation ; sh:message "A short name." .
`,
  [`${ONTOLOGY}/queries/rules/.DS_Store`]: '',
};

const planOf = (type: string, id: string, title: string): string => `@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
@prefix v: <${VERSION_BASE}> .

:01900000-0000-7000-8000-00000000000${id}
  a p:${type} ;
  p:hasVersion v:new ;
  p:title "${title}" .
`;

const plain: Tree = {
  ...ontology,
  [`/repo/${GARDEN}`]: planOf('GardenPlan', '1', 'Beans'),
  [`/repo/${NOTE}`]: planOf('NotePlan', '2', 'Rain'),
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
    mint: { now: Date.parse('2026-01-09T09:00:00Z'), digits: (count) => '7'.repeat(count) },
    writeFile: async (file, text) => {
      written[`/repo/${file}`] = text;
    },
  });
  return { ...result, written };
}

/** The ontology with its two templates, as the command makes them. */
async function made(): Promise<Tree> {
  const { written } = await run(plain, [], '--fix');
  return { ...plain, ...written };
}

/** The same, with the text of the template of a note changed. */
async function withNote(change: (text: string) => string): Promise<Tree> {
  const tree = await made();
  return { ...tree, [`/repo/${NOTE}`]: change(tree[`/repo/${NOTE}`] ?? '') };
}

describe('the comments of a template', () => {
  it('are no fault of its plan, since a new one has none', async () => {
    const rule = `rule:no-comment a sh:PropertyShape ; sh:targetClass plan:GardenPlan , plan:NotePlan ;
  sh:path plan:frontMatterCommentCount ; sh:maxInclusive 0 ;
  sh:severity sh:Violation ; sh:message "No comment." .
`;
    const files = { ...plain, [SHAPES]: `${plain[SHAPES] ?? ''}${rule}` };
    const { exitCode, errors, written } = await run(files, [], '--fix');

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
    expect(written[`/repo/${GARDEN}`]).toMatch(/^# /u);
  });
});

describe('the making of the templates', () => {
  it('writes the comments and the version of each, and the comparison then passes', async () => {
    const { exitCode, errors, output, written } = await run(plain, [], '--fix');

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
    expect(output.at(-1)).toContain('pnpm skills:generate');
    expect(Object.keys(written)).toStrictEqual([`/repo/${GARDEN}`, `/repo/${NOTE}`]);
    expect(written[`/repo/${NOTE}`]).toContain('# p:title: Its name.\n');
    expect(written[`/repo/${NOTE}`]).not.toContain('v:new ;');
    expect(await run({ ...plain, ...written }, [])).toMatchObject({ exitCode: 0, errors: [] });
  });

  it('writes nothing where nothing has changed', async () => {
    expect(await run(await made(), [], '--fix')).toMatchObject({ exitCode: 0, written: {} });
  });

  it('names the file that could not be written', async () => {
    const result = await runReferenceCommand({
      argv: ['--fix'],
      cwd: '/repo',
      fileSystem: treeOf(plain),
      mint: { now: 0, digits: (count) => '7'.repeat(count) },
      writeFile: async () => {
        throw new Error('The disk is full.');
      },
    });

    expect(result).toMatchObject({
      exitCode: 2,
      errors: [`unwritable: \`${GARDEN}\` could not be written: The disk is full.`],
    });
  });
});

describe('the comparison of the templates with the ontology', () => {
  it('says that every template is out of date once a definition has changed', async () => {
    const tree = await made();
    const changed = { ...tree, [TERMS]: (tree[TERMS] ?? '').replace('Its name.', 'Its label.') };
    const { exitCode, errors } = await run(changed, []);

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([
      expect.stringContaining(`\`${GARDEN}\` is not as the ontology makes it, from line `),
      expect.stringContaining(`\`${NOTE}\` is not as the ontology makes it, from line `),
    ]);
  });

  it('refuses a template whose plan breaks a rule, by the name of the rule', async () => {
    const long = await withNote((text) => text.replace('"Rain"', '"Rain that falls on a garden"'));
    const { exitCode, errors } = await run(long, []);

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([expect.stringMatching(/note\.ttl.*plan-title: A short name\./u)]);
  });

  it('refuses a template that names a folder in which a plan that is no template lies, at any depth', async () => {
    const files = {
      ...plain,
      [`${ONTOLOGY}/context.jsonld`]: JSON.stringify({
        '@context': { ...WORDS, writes: `${PLAN}writes` },
      }),
      [TERMS]: `${plain[TERMS] ?? ''}plan:writes skos:definition "What it changes." .
${PLACE_TERMS.map((name) => `plan:${name} a rdfs:Resource .`).join('\n')}
`,
      [SHAPES]: `${(plain[SHAPES] ?? '').replaceAll('plan:title plan:hasVersion', '$& plan:writes')}
rule:plan-writes a sh:PropertyShape ; sh:targetClass plan:GardenPlan , plan:NotePlan ;
  sh:path plan:writes ; sh:maxCount 9 ; sh:severity sh:Violation ; sh:message "A few paths." .
`,
      [`${ONTOLOGY}/queries/rules/plan-not-read.rq`]: `PREFIX plan: <${PLAN}>
SELECT ?subject (<http://www.w3.org/ns/shacl#Violation> AS ?severity) ("A plan lies there." AS ?message)
WHERE { ?place plan:holdsPlanNotRead true ; plan:placeName ?where . ?subject plan:writes ?where }`,
      [`/repo/${NOTE}`]: planOf('NotePlan', '2', 'Rain').replace(
        '"Rain" .',
        `"Rain" ;\n  p:writes "${PROJECT}/docs/" .`,
      ),
      [`/repo/${PROJECT_FOLDER}/docs/deep/plan.md`]: '---\ntype: NotePlan\n---\n',
    };
    const { errors } = await run(files, [], '--fix');

    expect(errors).toStrictEqual([
      expect.stringMatching(/note\.ttl.*plan-not-read: A plan lies there\./u),
    ]);
  });

  it('refuses a template that is no Turtle', async () => {
    const { exitCode, errors } = await run(await withNote((text) => text.replace(' .', '')), []);

    expect(exitCode).toBe(1);
    expect(errors.join('\n')).toContain(NOTE);
  });

  it('tells a fault in the Turtle by its line in the file, the comments counted', async () => {
    const faulty = planOf('NotePlan', '2', 'Rain').replace('"Rain"', 'Rain');
    const { exitCode, errors } = await run(await withNote(() => `# One.\n# Two.\n${faulty}`), []);

    expect(exitCode).toBe(1);
    expect(errors).toContainEqual(expect.stringMatching(/note\.ttl.* on line 10\b/u));
  });

  it('takes the line ends of a Windows checkout for what they are', async () => {
    const windows = await withNote((text) => text.replaceAll('\n', '\r\n'));

    expect(await run(windows, [])).toMatchObject({ exitCode: 0 });
  });

  it('refuses a tier with no template, and one with two', async () => {
    const two = await withNote(() => planOf('GardenPlan', '3', 'Peas'));
    const { exitCode, errors } = await run(two, []);

    expect(exitCode).toBe(1);
    expect(errors).toContainEqual(expect.stringContaining('has 2 templates of a `p:GardenPlan`'));
    expect(errors).toContainEqual(expect.stringContaining('has 0 templates of a `p:NotePlan`'));
  });

  it.each([`${ASSETS_FOLDER}/note-plan.md.template`, `${PROJECT_FOLDER}/plans/note.md`])(
    'refuses what is no template and could be copied: %s',
    async (file) => {
      const { exitCode, errors } = await run({ ...(await made()), [`/repo/${file}`]: '#' }, []);

      expect(exitCode).toBe(1);
      expect(errors).toStrictEqual([expect.stringContaining(`\`${file}\` is no template`)]);
    },
  );
});

describe('what stops the command', () => {
  it.each([
    { what: 'there is no tier', says: 'no-tier: ', from: /rdfs:subClassOf/gu, to: 'rdfs:seeAlso' },
    {
      what: 'a field has no definition',
      says: 'plan:title lacks a definition.',
      from: /plan:title skos:definition "Its name." \./u,
      to: '',
    },
  ])('is that $what', async ({ says, from, to }) => {
    const changed = { ...plain, [TERMS]: (plain[TERMS] ?? '').replace(from, to) };
    const { exitCode, errors, written } = await run(changed, [], '--fix');

    expect(exitCode).toBe(2);
    expect(errors[0]).toContain(says);
    expect(written).toStrictEqual({});
  });

  it('is a link in the place of a template', async () => {
    const { exitCode, errors, written } = await run(
      plain,
      [`/repo/${PROJECT_FOLDER}/plans/more`],
      '--fix',
    );

    expect(exitCode).toBe(2);
    expect(errors).toStrictEqual([expect.stringContaining('is a symbolic link')]);
    expect(written).toStrictEqual({});
  });

  it('is a flag that is not known, with how the command is run', async () => {
    const { exitCode, errors } = await run(plain, [], '--fixx');

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/--fixx[^]*Usage: /u);
  });
});
