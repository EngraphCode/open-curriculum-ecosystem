/** Proves, from source and over a tree in memory, that a plan in Turtle on main is compared with that of today as its page is, whichever form either has. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { DELIVERY_PLAN, NOW, ontologyFiles } from './test-helpers/samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

type Tree = Readonly<Record<string, string>>;
type Form = 'md' | 'ttl';

const LISTS = '.agent/plans/repositories.json';
const TIERS = '.agent/plans/tiers';
const ONTOLOGY = '/repo/.agent/ontologies/planning';
const RULES = `${ONTOLOGY}/queries/rules`;
const OTHER_ID = '01900000-0000-7000-8000-0000000000aa';
const AGREEMENT = '01900000-0000-7000-8000-000000000006';
const OTHER_AGREEMENT = '01900000-0000-7000-8000-000000000007';
const STAGE = '01900000-0000-7000-8000-000000000008';
const THIRD_ID = '01900000-0000-7000-8000-0000000000bb';

/** The fields of an agreement and of a stage, beside those of the samples. */
const FIELDS = JSON.stringify({
  agreed: {
    '@id': `${PLAN}hasAgreement`,
    '@context': { version: { '@id': `${PLAN}agreesTo`, '@type': '@id' } },
  },
  stages: { '@id': `${PLAN}hasStage` },
}).slice(1, -1);

const HOLDING = `@prefix plan: <${PLAN}> .
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
plan:hasAgreement rdfs:subPropertyOf plan:holds .
plan:hasStage rdfs:subPropertyOf plan:holds .
`;

const rule = (message: string, where: string): string => `PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("${message}" AS ?message) WHERE { ${where} }
`;

const ruleQueries: Tree = {
  [`${RULES}/agreement-changed.rq`]: rule(
    'its agreement is another',
    `GRAPH plan:onMain { ?subject plan:hasAgreement/plan:agreesTo ?was } ?subject a ?level .
     FILTER NOT EXISTS { ?subject plan:hasAgreement/plan:agreesTo ?was }`,
  ),
  [`${RULES}/agreed-plan-gone.rq`]: rule(
    'it was agreed, and is gone',
    `GRAPH plan:onMain { ?subject plan:hasAgreement ?was } FILTER NOT EXISTS { ?subject a ?level }`,
  ),
  [`${RULES}/agreed-as-named.rq`]: rule(
    'main has no agreement to this outline',
    `?subject plan:hasAgreement ?agreement . ?mark plan:markOf ?subject ; plan:outlineMark ?now .
     FILTER NOT EXISTS {
       GRAPH plan:onMain { ?subject plan:hasAgreement ?agreement . ?mark plan:outlineMark ?now }
     }`,
  ),
  [`${RULES}/another-id.rq`]: rule(
    'it had another id',
    `?subject plan:idBefore ?before . FILTER(?before != STRAFTER(STR(?subject), "/planning/"))`,
  ),
};

const ontology: Tree = {
  ...ontologyTree,
  [`${ONTOLOGY}/context.jsonld`]: ontologyFiles.context.text.replace(
    '"@context":{',
    `"@context":{${FIELDS},`,
  ),
  [`${ONTOLOGY}/rules/holding.ttl`]: HOLDING,
  ...ruleQueries,
};

/** What a test changes in the delivery plan, which main has as agreed. */
interface Said {
  readonly id?: string;
  readonly title?: string;
  readonly agreesTo?: string;
  readonly isWrittenOut?: boolean;
}

/** The same delivery plan, in each form. */
const inForm: Readonly<Record<Form, (said?: Said) => string>> = {
  md: ({ id = DELIVERY_PLAN, title = 'The terms', agreesTo = 'one', isWrittenOut } = {}) => `---
id: ${id}
type: DeliveryPlan
title: ${title}
${isWrittenOut === true ? `stages:\n  - id: ${STAGE}\n    title: The first\n` : ''}agreed:
  - id: ${AGREEMENT}
    version: ${agreesTo}
---

# ${title}

One list of terms.
`,
  ttl: ({ id = DELIVERY_PLAN, title = 'The terms', agreesTo = 'one', isWrittenOut } = {}) => `
@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
:${id} a p:DeliveryPlan ; p:title "${title}" ; p:summary "One list of terms." ;
  p:hasAgreement :${AGREEMENT} .
:${AGREEMENT} p:agreesTo :${agreesTo} .
${isWrittenOut === true ? `:${id} p:hasStage :${STAGE} . :${STAGE} p:title "The first" .` : ''}
`,
};

const listsWith = (...folders: readonly string[]): string =>
  JSON.stringify({
    read_with: ['alpha'],
    left_to_another_check: [],
    not_real: folders.map((folder) => ({ folder, reason: 'examples' })),
  });

const planAt = (form: Form, said?: Said, place = `${TIERS}/plan`): Tree => ({
  [`${place}.${form}`]: inForm[form](said),
});

/** Run over `alpha`, with these files on main and those today. Git says of none that it was moved, unless it is told. */
async function run(onMain: Tree, today: Tree, moved: Tree = {}): Promise<CommandResult> {
  const lists = { [LISTS]: listsWith(), [`${TIERS}/README.md`]: 'Words about plans.' };
  const there = Object.entries({ ...lists, ...today });
  const files = {
    ...ontology,
    ...Object.fromEntries(there.map(([file, text]) => [`/alpha/${file}`, text])),
  };
  const result = await runPlansCommand({
    argv: ['--root', `alpha=/alpha/${TIERS}`],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
    runGit: gitOver({ tops: ['/alpha/'], files, onMain: { ...lists, ...onMain }, moved }),
  });
  return { ...result, errors: result.errors.map(withSlashes) };
}

const inPageNames = ({ exitCode, output, errors }: CommandResult): CommandResult => ({
  exitCode,
  output: output.map((line) => line.replaceAll('.ttl', '.md')),
  errors,
});

/** The form that a plan has on main, and the one that it has today. */
const FORMS: readonly (readonly [Form, Form])[] = [
  ['ttl', 'ttl'],
  ['md', 'ttl'],
  ['ttl', 'md'],
];

describe.each(FORMS)('an agreed plan that is .%s on main and .%s today', (before, now) => {
  /** The run in these forms, once it was seen to say what it says where both are pages. */
  async function asOnAPage(today?: Said): Promise<CommandResult> {
    const result = await run(planAt(before), planAt(now, today));
    expect(inPageNames(result)).toStrictEqual(await run(planAt('md'), planAt('md', today)));
    return result;
  }

  it('breaks no rule where it says the same', async () => {
    const { exitCode, errors } = await asOnAPage();

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });

  it('is refused where its text was changed, and the mark of the agreement by hand', async () => {
    const { exitCode, output } = await asOnAPage({ title: 'Other terms', agreesTo: 'two' });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('agreement-changed: its agreement is another');
  });

  it('keeps the agreement that it had when it was only named, once it is written out', async () => {
    const { exitCode, errors } = await asOnAPage({ isWrittenOut: true });

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });

  it('is refused under another id', async () => {
    const { exitCode, output } = await asOnAPage({ id: OTHER_ID });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('another-id: it had another id');
  });

  it('is refused where its folder is put on a list, since nothing would say that it went', async () => {
    const { exitCode, errors } = await run(planAt(before, {}, 'docs/plan'), {
      ...planAt(now, {}, 'docs/plan'),
      [LISTS]: listsWith('docs/'),
    });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain(`hidden-plan: alpha: `);
    expect(errors.join('\n')).toContain(`docs/plan.${now}`);
  });
});

describe('a plan in Turtle on main', () => {
  it('is refused where it was agreed and is deleted, as its page is', async () => {
    const result = await run(planAt('ttl'), {});

    expect(result.exitCode).toBe(1);
    expect(result.output.join('\n')).toContain('agreed-plan-gone: it was agreed, and is gone');
    expect(inPageNames(result)).toStrictEqual(await run(planAt('md'), {}));
  });

  it('has its id known where git says that it was moved', async () => {
    const { output } = await run(
      planAt('ttl'),
      planAt('ttl', { id: OTHER_ID }, `${TIERS}/new/plan`),
      { [`${TIERS}/plan.ttl`]: `${TIERS}/new/plan.ttl` },
    );

    expect(output.join('\n')).toContain('another-id: it had another id');
  });

  it('is no other plan than its own where a page beside it is taken out', async () => {
    const page = inForm.md({ id: OTHER_ID }).replace(AGREEMENT, OTHER_AGREEMENT);
    const onMain = { [`${TIERS}/plan.md`]: page, ...planAt('ttl') };
    const { output, errors } = await run(onMain, planAt('ttl'));

    expect(errors).toStrictEqual([]);
    expect(output.join('\n')).toContain('agreed-plan-gone');
    expect(output.join('\n')).not.toContain('another-id');
  });

  it('is no other form of a page that is still there', async () => {
    const beside = inForm.ttl({ id: OTHER_ID }).replaceAll(AGREEMENT, OTHER_AGREEMENT);
    const today = { ...planAt('md'), [`${TIERS}/plan.ttl`]: beside };
    const { output, errors } = await run(planAt('md'), today);

    expect(errors).toStrictEqual([]);
    expect(output.join('\n')).not.toContain('another-id');
  });

  it('is not taken for the page that git says was moved elsewhere', async () => {
    const beside = inForm.ttl({ id: THIRD_ID }).replaceAll(AGREEMENT, OTHER_AGREEMENT);
    const today = {
      ...planAt('md', { id: OTHER_ID }, `${TIERS}/other`),
      [`${TIERS}/plan.ttl`]: beside,
    };
    const { output, errors } = await run(planAt('md'), today, {
      [`${TIERS}/plan.md`]: `${TIERS}/other.md`,
    });

    expect(errors).toStrictEqual([]);
    expect(output.filter((line) => line.includes('another-id'))).toStrictEqual([
      expect.stringContaining('other.md'),
    ]);
  });

  it.each([
    ['is no Turtle', `${TIERS}/plan.ttl`, 'a b'],
    [
      'names the ontology and is no Turtle, outside the folder of plans',
      'docs/plan.ttl',
      `@prefix p: <${PLAN}> . a b`,
    ],
    ['holds no plan', `${TIERS}/plan.ttl`, `<${PLAN_BASE}a> <${PLAN}title> "A" .`],
    [
      'has a field of a plan and no level',
      'docs/plan.ttl',
      `<${PLAN_BASE}a> <${PLAN}hasCriterion> <${PLAN_BASE}b> .`,
    ],
  ])('is refused by its path where it %s, also when today it is mended', async (_, file, text) => {
    const { exitCode, errors } = await run({ [file]: text }, planAt('ttl'));

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^unreadable-on-main: alpha: main at base .*--against/u);
    expect(errors.join('\n')).toContain(`${file}: `);
  });

  it('is named beside each other file that cannot be read', async () => {
    const bad = { [`${TIERS}/one.ttl`]: 'a b', [`${TIERS}/two.ttl`]: 'a b' };
    const { errors } = await run(bad, {});

    expect(errors.join('\n')).toContain(`${TIERS}/one.ttl: `);
    expect(errors.join('\n')).toContain(`${TIERS}/two.ttl: `);
  });

  it('is passed over unparsed outside the folder of plans, where it does not name the ontology', async () => {
    const other = { 'docs/a.ttl': 'a b' };
    const { exitCode, errors } = await run({ ...planAt('ttl'), ...other }, planAt('ttl'));

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });

  it('is not read where it speaks of no plan, outside the folder of plans', async () => {
    const other = { 'docs/a.ttl': `<${PLAN_BASE}a> <${PLAN}title> "A" .` };
    const { exitCode, errors } = await run({ ...planAt('ttl'), ...other }, planAt('ttl'));

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });

  describe('in a folder that is left to another check', () => {
    const lists = {
      [LISTS]: JSON.stringify({
        read_with: ['alpha'],
        left_to_another_check: [{ folder: 'docs/', check: 'another' }],
        not_real: [],
      }),
    };

    it('is counted, and what holds no plan is not', async () => {
      const left = planAt('ttl', {}, 'docs/plan');
      const noPlan = { 'docs/a.ttl': `<${PLAN_BASE}a> <${PLAN}title> "A" .` };
      const other = { 'docs/b.ttl': 'a b' };
      const onMain = { ...lists, ...left, ...noPlan, ...other };
      const { output, errors } = await run(onMain, { ...lists, ...left });

      expect(errors).toStrictEqual([]);
      expect(output).toContain('alpha: left to another check, 1 in docs/ (1 on main): another');
    });

    it('is refused by its path where it names the ontology and is no Turtle', async () => {
      const bad = { 'docs/a.ttl': `@prefix p: <${PLAN}> . a b` };
      const { exitCode, errors } = await run(
        { ...lists, ...bad },
        { ...lists, ...planAt('ttl', {}, 'docs/plan') },
      );

      expect(exitCode).toBe(2);
      expect(errors.join('\n')).toMatch(/^unreadable-on-main: .*docs\/a\.ttl: /u);
    });
  });
});
