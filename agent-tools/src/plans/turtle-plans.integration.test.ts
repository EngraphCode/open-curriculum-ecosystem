/** Proves, from source and over a tree in memory, that the command reads a plan in Turtle as it reads its page. */

import { loadFrontMatter } from '@oaknational/graph-ingest/front-matter';
import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { formsOf } from './forms.js';
import { marksOf } from './marks.js';
import { planWordsOf } from './plan-words.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import {
  CRITERION,
  DELIVERY_PLAN,
  deliveryPlanText,
  NOW,
  ontologyFiles,
  WORK_PLAN,
  workPlanText,
} from './test-helpers/samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';
import { pageFromTurtle } from './turtle-page.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

type Tree = Readonly<Record<string, string>>;

const LISTS = '/alpha/.agent/plans/repositories.json';
const PLANS = '/alpha/.agent/plans/tiers';
const DELIVERY = `${PLANS}/delivery-plan.md`;

/** The sample work plan as Turtle. */
const workPlanTurtle = (proofKind = 'test', summary = 'They are written down.'): string => `
@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
:${WORK_PLAN} a p:WorkPlan ;
  p:title "Write the terms" ;
  p:serves :${DELIVERY_PLAN} ;
  p:hasCriterion :${CRITERION} ;
  p:agreedAt "2026-01-01T09:00:00Z"^^xsd:dateTime ;
  p:summary "${summary}" .
:${CRITERION} p:text "The terms load" ; p:hasProof :01900000-0000-7000-8000-000000000004 .
:01900000-0000-7000-8000-000000000004 p:proofKind p:${proofKind} .
`;

const listsWith = (...folders: readonly string[]): string =>
  JSON.stringify({
    read_with: ['alpha'],
    left_to_another_check: [],
    not_real: folders.map((folder) => ({ folder, reason: 'examples' })),
  });

const alpha: Tree = {
  ...ontologyTree,
  [LISTS]: listsWith(),
  [DELIVERY]: deliveryPlanText,
};

interface Run extends CommandResult {
  readonly written: readonly string[];
}

async function run(
  more: Tree,
  argv: readonly string[] = [],
  links: readonly string[] = [],
): Promise<Run> {
  const files = { ...alpha, ...more };
  const linked = Object.fromEntries(links.map((link) => [link, '']));
  const written: string[] = [];
  const result = await runPlansCommand({
    argv: ['--root', `alpha=${PLANS}`, ...argv],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: {
      ...treeOf(files, links),
      writeFile: async (file) => {
        written.push(withSlashes(file));
      },
    },
    runGit: gitOver({ tops: ['/alpha/'], files: { ...files, ...linked } }),
  });
  return { ...result, errors: result.errors.map(withSlashes), written };
}

const asPage = ({ exitCode, output, errors }: Run): CommandResult => ({
  exitCode,
  output: output.map((line) => line.replaceAll('.ttl', '.md')),
  errors,
});

describe('a plan in Turtle', () => {
  it.each([
    ['in the folder of plans', `${PLANS}/work-plan`],
    ['elsewhere in the checkout', '/alpha/docs/work-plan'],
  ])('gives the same answers as its page, %s', async (_, file) => {
    const turtle = await run({ [`${file}.ttl`]: workPlanTurtle() });

    expect(turtle.exitCode).toBe(0);
    expect(turtle.output.join('\n')).toContain('Write the terms');
    expect(asPage(turtle)).toStrictEqual(asPage(await run({ [`${file}.md`]: workPlanText() })));
  });

  it.each([
    ['in the folder of plans', `${PLANS}/work-plan`],
    ['elsewhere in the checkout', '/alpha/docs/work-plan'],
  ])('breaks the same rule as its page, %s', async (_, file) => {
    const turtle = await run({ [`${file}.ttl`]: workPlanTurtle('reading') });

    expect(turtle.exitCode).toBe(1);
    expect(turtle.output.join('\n')).toContain('work-plan.ttl) at ');
    expect(asPage(turtle)).toStrictEqual(
      asPage(await run({ [`${file}.md`]: workPlanText({ proofKind: 'reading' }) })),
    );
  });

  it('has the marks of its page, those of its agreement and its sections among them', async () => {
    const ontology = unwrap(readOntology(ontologyFiles));
    const turtle = `${workPlanTurtle()} :${WORK_PLAN} p:intent "Everybody uses *one* list." .`;
    const page = unwrap(
      pageFromTurtle(
        { path: 'work-plan.ttl', text: turtle },
        planWordsOf(ontology).page,
        'work-plan.ttl',
      ),
    );
    const marks = async (text = '') => {
      const files = [
        { repository: 'alpha', path: 'delivery-plan.md', text: deliveryPlanText },
        { repository: 'alpha', path: 'work-plan', text },
      ];
      return marksOf(unwrap(await loadFrontMatter(files, formsOf(ontology))), ontology.markTerms);
    };

    const ofThePage = await marks(`${workPlanText()}\n## Intent\n\nEverybody uses *one* list.\n`);
    expect(await marks(page?.text)).toStrictEqual(ofThePage);
    expect(ofThePage).not.toStrictEqual(await marks(workPlanText()));
  });

  it.each([
    [
      'holds no plan',
      `${PLANS}/work/a.ttl`,
      `<${PLAN_BASE}a> <${PLAN}title> "A" .`,
      'bad-plan',
      'It holds no plan, and lies in the folder of plans.',
    ],
    ['is no Turtle', `${PLANS}/work/a.ttl`, 'a b', 'bad-turtle', 'on line 1'],
    [
      'speaks of a plan elsewhere, and is no Turtle',
      '/alpha/docs/a.ttl',
      `<${PLAN_BASE}a> a <${PLAN}WorkPlan>`,
      'bad-turtle',
      'on line 1',
    ],
    [
      'has a heading in its prose, which would begin a section',
      `${PLANS}/work/a.ttl`,
      workPlanTurtle('test', String.raw`Written.\n\n## Intent\n\nNobody stated it.`),
      'bad-plan',
      `<${PLAN}intent> is not read from the page as it is said here.`,
    ],
    [
      'has a title that is no plain words',
      '/alpha/docs/a.ttl',
      workPlanTurtle().replace('"Write the terms"', '"Write *the* terms"'),
      'bad-plan',
      `<${PLAN}pageHeading> is not read from the page as it is said here.`,
    ],
  ])('ends the run by its path, where a file %s', async (_, file, text, name, words) => {
    const { exitCode, output, errors } = await run({ [file]: text });

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n')).toContain(`${name}: `);
    expect(errors.join('\n')).toContain(`${file}: `);
    expect(errors.join('\n')).toContain(words);
  });

  it.each([
    ['a term with no word', 'p:colour "red"', 'colour: red', 'colour is not a field here'],
    [
      'a heading that the program works out',
      'p:pageHeading "Two"',
      'page_heading: Two',
      'page_heading is added by the program: leave it out',
    ],
  ])('is refused for %s by the words of its page', async (_, statement, field, words) => {
    const turtle = `${workPlanTurtle()} :${WORK_PLAN} ${statement} .`;
    const page = workPlanText().replace('type: WorkPlan', `type: WorkPlan\n${field}`);
    const ofTurtle = await run({ [`${PLANS}/work-plan.ttl`]: turtle });
    const ofPage = await run({ [`${PLANS}/work-plan.md`]: page });

    expect([ofTurtle.exitCode, ofPage.exitCode]).toStrictEqual([1, 1]);
    expect(ofTurtle.output.join('\n')).toContain(words);
    expect(ofPage.output.join('\n')).toContain(words);
  });

  it('is read as far as it goes where it stood on main, and tells each term that was renamed since', async () => {
    const ontology = unwrap(readOntology(ontologyFiles));
    const page = unwrap(
      pageFromTurtle(
        {
          path: 'work-plan.ttl',
          text: `${workPlanTurtle()} :${WORK_PLAN} p:goal :two ; p:why "So." ; p:id "x" . :two p:text "A" .`,
        },
        planWordsOf(ontology).page,
        'work-plan.ttl',
      ),
    );
    const files = [{ repository: 'alpha', path: 'work-plan', text: page?.text ?? '' }];
    const loaded = unwrap(
      await loadFrontMatter(files, { ...formsOf(ontology), asFarAsItGoes: true }),
    );

    expect(new Set(loaded.leftOut.map(({ key }) => key))).toStrictEqual(
      new Set(['goal', `${PLAN}id`, 'why']),
    );
    expect(loaded.quads.map(({ object }) => object.value)).toContain('The terms load');
  });

  it('is counted, and not judged, in a folder of plans that are not real', async () => {
    const two = `${workPlanTurtle()} :two a p:DeliveryPlan ; p:colour "red" .`;
    const { exitCode, output } = await run({
      [LISTS]: listsWith('docs/tries/'),
      '/alpha/docs/tries/a.ttl': two,
    });

    expect(exitCode).toBe(0);
    expect(output.join('\n')).toContain('not real, and passed over, 1 in docs/tries/');
  });

  it('is refused behind a symbolic link, as a page is', async () => {
    const { exitCode, errors } = await run({}, [], ['/alpha/docs/a.ttl']);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^link: .*\/alpha\/docs\/a\.ttl/u);
  });

  it('is not written over with a page by the stamp, which says so', async () => {
    const { exitCode, output, written } = await run(
      { [`${PLANS}/work-plan.ttl`]: workPlanTurtle() },
      ['--stamp'],
    );

    expect(exitCode).toBe(1);
    expect(written.filter((file) => file.endsWith('.ttl'))).toStrictEqual([]);
    expect(output.join('\n')).toContain('work-plan.ttl: not-a-page: ');
  });
});

describe('Turtle that holds no plan', () => {
  it.each([
    ['', `<${PLAN_BASE}a> <${PLAN}title> "A" .`],
    [', broken, with no term of the plans', '<https://example.org/a> a'],
  ])('is passed over outside the folder of plans%s', async (_, text) => {
    const { exitCode } = await run({ '/alpha/docs/a.ttl': text });

    expect(exitCode).toBe(0);
  });
});
