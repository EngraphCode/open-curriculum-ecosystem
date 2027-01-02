/** Proves, from source and over a tree in memory, that a plan in Turtle on main is compared with that of today as its page is, whichever form that of main has. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { DELIVERY_PLAN, NOW, ontologyFiles } from './test-helpers/samples.js';
import { treeOf, withNoDrive } from './test-helpers/tree.js';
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

/** The plan with a field that no plan has, so that it cannot be read. */
const withFault = inForm.ttl().replace('p:title', 'p:colour "red" ; p:title');

/** The plan with something after it that is no Turtle. */
const notTurtle = (said?: Said): string => `${inForm.ttl(said)} a b`;

const LISTED = JSON.stringify({ read_with: ['alpha'] });

const planAt = (form: Form, said?: Said, place = `${TIERS}/plan`): Tree => ({
  [`${place}.${form}`]: inForm[form](said),
});

/** Run over `alpha`, with these files on main and those today. Git says of none that it was moved, unless it is told. */
async function run(onMain: Tree, today: Tree, moved: Tree = {}): Promise<CommandResult> {
  const lists = { [LISTS]: LISTED, [`${TIERS}/README.md`]: 'Words about plans.' };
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
  return { ...result, errors: result.errors.map(withNoDrive) };
}

const inPageNames = ({ exitCode, output, errors }: CommandResult): CommandResult => ({
  exitCode,
  output: output.map((line) => line.replaceAll('.ttl', '.md')),
  errors,
});

describe.each<Form>(['ttl', 'md'])('an agreed plan that was .%s on main', (before) => {
  /** The run over main in this form, once it was seen to say what it says where main has Turtle. */
  async function compared(today?: Said): Promise<CommandResult> {
    const result = await run(planAt(before), planAt('ttl', today));
    expect(inPageNames(result)).toStrictEqual(
      inPageNames(await run(planAt('ttl'), planAt('ttl', today))),
    );
    return result;
  }

  it('breaks no rule where it says the same', async () => {
    const { exitCode, errors } = await compared();

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });

  it('is refused where its text was changed, and the mark of the agreement by hand', async () => {
    const { exitCode, output } = await compared({ title: 'Other terms', agreesTo: 'two' });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('agreement-changed: its agreement is another');
  });

  it('keeps the agreement that it had when it was only named, once it is written out', async () => {
    const { exitCode, errors } = await compared({ isWrittenOut: true });

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });

  it('is refused under another id', async () => {
    const { exitCode, output } = await compared({ id: OTHER_ID });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('another-id: it had another id');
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

  it('is not taken for the page that git says was moved elsewhere', async () => {
    const beside = inForm.ttl({ id: THIRD_ID }).replaceAll(AGREEMENT, OTHER_AGREEMENT);
    const today = {
      ...planAt('ttl', { id: OTHER_ID }, `${TIERS}/other`),
      [`${TIERS}/plan.ttl`]: beside,
    };
    const { output, errors } = await run(planAt('md'), today, {
      [`${TIERS}/plan.md`]: `${TIERS}/other.ttl`,
    });

    expect(errors).toStrictEqual([]);
    expect(output.filter((line) => line.includes('another-id'))).toStrictEqual([
      expect.stringContaining('other.ttl'),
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
    ['is no Turtle and names no plan, outside the folder of plans', 'docs/plan.ttl', 'a b'],
    [
      'has a field of a plan and no level',
      'docs/plan.ttl',
      `<${PLAN_BASE}a> <${PLAN}hasCriterion> <${PLAN_BASE}b> .`,
    ],
  ])('is refused by its path where it %s, whatever stands here now', async (_, file, text) => {
    const { exitCode, output } = await run({ [file]: text }, planAt('ttl'));

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(
      /: unreadable-on-main: Main, where this checkout left it, has .*cannot be read.* At base: /u,
    );
    expect(output.join('\n')).toContain(`- alpha/${file}: unreadable-on-main: `);
  });

  it('is named beside each other file that cannot be read', async () => {
    const bad = { [`${TIERS}/one.ttl`]: 'a b', [`${TIERS}/two.ttl`]: 'a b' };
    const { output } = await run(bad, {});

    expect(output.join('\n')).toContain(`- alpha/${TIERS}/one.ttl: unreadable-on-main: `);
    expect(output.join('\n')).toContain(`- alpha/${TIERS}/two.ttl: unreadable-on-main: `);
  });

  it('is told once where its file cannot be read today either', async () => {
    const bad = { [`${TIERS}/plan.ttl`]: 'a b' };
    const { output } = await run(bad, bad);

    expect(output).toContain('Errors (at least 1)');
    expect(output.join('\n')).toMatch(
      /^- alpha\/\S+plan\.ttl: bad-turtle: .*Main, where this checkout left it, has this file so that it cannot be read.* At base: /mu,
    );
  });

  it('is told once where it was a page there, and is Turtle today that cannot be read', async () => {
    const page = { [`${TIERS}/plan.md`]: '---\ntype: DeliveryPlan\n---\n' };
    const { output } = await run(page, { [`${TIERS}/plan.ttl`]: 'a b' });

    expect(output).toContain('Errors (at least 1)');
    expect(output.join('\n')).toMatch(
      /^- alpha\/\S+plan\.ttl: bad-turtle: .*Main, where this checkout left it, has this file .* At base: /mu,
    );
  });

  it('is told once for each of two files that have one id, today and on main', async () => {
    const two = { ...planAt('ttl'), ...planAt('ttl', {}, `${TIERS}/copy`) };
    const { output } = await run(two, two);

    expect(output).toContain('Errors (at least 2)');
    expect(
      output.filter((line) =>
        /: duplicate-id: .*Main, where this checkout left it, has this file .* At base: /u.test(
          line,
        ),
      ),
    ).toHaveLength(2);
  });

  it('is not missed where it was a page, and is Turtle today that cannot be read', async () => {
    const { output } = await run(planAt('md'), { [`${TIERS}/plan.ttl`]: 'a b' });

    expect(output).toContain('Errors (at least 1)');
    expect(output.join('\n')).not.toContain('it was agreed, and is gone');
  });

  it.each<[string, Form, Tree]>([
    [
      'its old page beside the Turtle that took its place, which has a fault',
      'md',
      { ...planAt('md'), [`${TIERS}/plan.ttl`]: withFault },
    ],
    ['a file at another place, which has a fault', 'ttl', { [`${TIERS}/other.ttl`]: withFault }],
    ['a page that took the place of the Turtle', 'ttl', planAt('md')],
  ])('is not missed where its id stands today in %s', async (_, form, today) => {
    const { exitCode, output } = await run(planAt(form), today);

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(/: (?:unknown-key|plan-not-turtle): /u);
    expect(output.join('\n')).not.toContain('it was agreed, and is gone');
  });

  it('is still compared where its old page stands beside the Turtle that took its place', async () => {
    const today = { ...planAt('md'), ...planAt('ttl', { agreesTo: 'two' }) };
    const { output } = await run(planAt('md'), today);

    expect(output).toContain('Errors (at least 1)');
    expect(output).toContain('Not certain until the files above are mended (1)');
    expect(output.join('\n')).toContain(`- alpha/${TIERS}/plan.md: plan-not-turtle: `);
    expect(output.join('\n')).toContain('its agreement is another');
  });

  it.each([
    ['no good Turtle', 'ttl', 'a b'],
    ['in Markdown', 'md', '---\ntype: DeliveryPlan\n---\n'],
  ] as const)('is not missed where its file is there today and is %s', async (_, form, text) => {
    const before = planAt(form);
    const { output } = await run(before, { [`${TIERS}/plan.${form}`]: text });

    expect(output).toContain('Errors (at least 1)');
    expect(output.join('\n')).not.toContain('it was agreed, and is gone');
  });

  it('is missed where it lay outside the folder of plans, with prefixes relative to a base address', async () => {
    const shorter = inForm
      .ttl()
      .replace(`<${PLAN_BASE}>`, '<planning/>')
      .replace(`<${PLAN}>`, '<planning#>');
    const onMain = { 'docs/a.ttl': `@base <https://example.org/oce/> .${shorter}` };
    const { output } = await run(onMain, {});

    expect(output.join('\n')).toContain('agreed-plan-gone: it was agreed, and is gone');
  });

  it('is not read where it speaks of no plan, outside the folder of plans', async () => {
    const other = { 'docs/a.ttl': `<${PLAN_BASE}a> <${PLAN}title> "A" .` };
    const { exitCode, errors } = await run({ ...planAt('ttl'), ...other }, planAt('ttl'));

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });

  it('is missed where it went to the folder of old pages, or became a page there', async () => {
    const old = 'records/non-compliant-plans/plan';
    const asTurtle = await run(planAt('ttl'), planAt('ttl', { id: OTHER_ID }, old), {
      [`${TIERS}/plan.ttl`]: `${old}.ttl`,
    });
    const asPage = await run(
      planAt('ttl'),
      { [`${old}.md`]: '---\ntype: DeliveryPlan\n---\n' },
      { [`${TIERS}/plan.ttl`]: `${old}.md` },
    );

    expect(asTurtle.output.join('\n')).toContain('it was agreed, and is gone');
    expect(asPage.output.join('\n')).toContain('it was agreed, and is gone');
  });
});

describe('an agreed plan whose file today has a fault, or whose place another has', () => {
  it('is not missed where it was a page, and is Turtle at another place today that is no good', async () => {
    const { output } = await run(planAt('md'), {
      '.agent/plans/turtle/terms.ttl': notTurtle(),
    });

    expect(output).toContain('Errors (at least 1)');
    expect(output.join('\n')).toContain(': bad-turtle: ');
    expect(output.join('\n')).not.toContain('it was agreed, and is gone');
  });

  it.each([
    ['is no good Turtle', 'bad-turtle', notTurtle({ id: OTHER_ID })],
    ['has an unknown field', 'unknown-key', withFault.replaceAll(DELIVERY_PLAN, OTHER_ID)],
  ])(
    'is missed where another plan stands today in its file, one that %s',
    async (_, fault, text) => {
      const { output } = await run(planAt('ttl'), { [`${TIERS}/plan.ttl`]: text });

      expect(output.join('\n')).toContain(`: ${fault}: `);
      expect(output.join('\n')).toContain('agreed-plan-gone: it was agreed, and is gone');
    },
  );

  it('is not missed where its own file gives it today what is no id', async () => {
    const { output } = await run(planAt('ttl'), planAt('ttl', { id: 'terms' }));

    expect(output).toContain('Errors (at least 1)');
    expect(output.join('\n')).toContain(': bad-id: ');
  });

  it('is not missed where it stands today after another plan in its file', async () => {
    const two = `${inForm.ttl({ id: OTHER_ID }).replaceAll(AGREEMENT, OTHER_AGREEMENT)}${inForm.ttl()}`;
    const { output } = await run(planAt('ttl'), { [`${TIERS}/plan.ttl`]: two });

    expect(output.join('\n')).toContain('It holds 2 plans.');
    expect(output.join('\n')).not.toContain('it was agreed, and is gone');
  });
});
