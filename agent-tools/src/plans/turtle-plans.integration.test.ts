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

/** The sample ontology with every level, and with the words that stand for one property here and another there. */
const everyLevel: Tree = {
  '/repo/.agent/ontologies/planning/context.jsonld': ontologyFiles.context.text
    .replace('"agreed_at":', '"at":')
    .replace(
      `"version":"${PLAN}hasVersion"`,
      `"Vision":"${PLAN}Vision","Initiative":"${PLAN}Initiative","StrategicPlan":"${PLAN}StrategicPlan","JobCard":"${PLAN}JobCard",
      "place":"${PLAN}place","version":{"@id":"${PLAN}hasVersion","@type":"@id"},
      "agreed":{"@id":"${PLAN}hasAgreement","@context":{"version":{"@id":"${PLAN}agreesTo","@type":"@id"}}},
      "kind":{"@id":"${PLAN}workKind","@type":"@vocab","@context":{"new work":"${PLAN}newWork"}}`,
    ),
  '/repo/.agent/ontologies/planning/planning.ttl': `${ontologyFiles.terms[0]?.text ?? ''}
plan:Vision rdfs:subClassOf plan:Plan .
plan:Initiative rdfs:subClassOf plan:Plan .
plan:StrategicPlan rdfs:subClassOf plan:Plan .
plan:JobCard rdfs:subClassOf plan:Plan .
plan:hasAgreement rdfs:subPropertyOf plan:holds .
`,
};

/** A plan with a version, an agreement and a proof, any of which can be said by another property. Its place and its summary are in a form that a page does not keep. */
const planTurtle = ({
  level = 'WorkPlan',
  version = 'p:hasVersion',
  kind = 'p:proofKind',
  agreement = 'p:agreedAt "2026-01-01T09:00:00Z"^^xsd:dateTime ; p:agreesTo :nine',
}): string => String.raw`
@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
:${WORK_PLAN} a p:${level} ;
  p:title "Write the terms" ;
  ${version} :nine ;
  p:workKind p:newWork ;
  p:place 02 ;
  p:summary " They are written down.\r\nAll of them. " ;
  p:intent "Everybody uses *one* list." ;
  p:hasAgreement :01900000-0000-7000-8000-000000000005 ;
  p:hasCriterion :${CRITERION} .
:01900000-0000-7000-8000-000000000005 ${agreement} .
:${CRITERION} p:place 1 ; p:text "The terms load" ; p:hasProof :01900000-0000-7000-8000-000000000004 .
:01900000-0000-7000-8000-000000000004 ${kind} p:test .
`;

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
      `Read, and not written: <${PLAN}intent> "Nobody stated it."`,
    ],
    [
      'has a title of two lines',
      '/alpha/docs/a.ttl',
      workPlanTurtle().replace('"Write the terms"', String.raw`"Write\nthe terms"`),
      'bad-plan',
      'is to be one line',
    ],
  ])('ends the run by its path, where a file %s', async (_, file, text, name, words) => {
    const { exitCode, output, errors } = await run({ [file]: text });

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n')).toContain(`${name}: `);
    expect(errors.join('\n')).toContain(`${file}: `);
    expect(errors.join('\n')).toContain(words);
  });

  it('is named with every other that cannot be read, wherever each lies', async () => {
    const { exitCode, output, errors } = await run({
      [`${PLANS}/work/a.ttl`]: 'a b',
      [`${PLANS}/work/b.ttl`]: `<${PLAN_BASE}a> <${PLAN}title> "A" .`,
      '/alpha/docs/c.ttl': workPlanTurtle().replace(
        '"Write the terms"',
        String.raw`"Write\nthe terms"`,
      ),
    });

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n').split('\n')).toStrictEqual([
      expect.stringMatching(/^bad-turtle: .*\/work\/a\.ttl: /u),
      expect.stringMatching(/^bad-plan: .*\/work\/b\.ttl: It holds no plan/u),
      expect.stringMatching(/^bad-plan: .*\/docs\/c\.ttl: .* is to be one line/u),
    ]);
  });

  it.each(['Write `the` terms', 'Write *the* terms'])(
    'may have the title "%s", as a page may',
    async (title) => {
      const turtle = workPlanTurtle().replace('Write the terms', title);
      const page = workPlanText()
        .replace('title: Write the terms', `title: '${title}'`)
        .replace('# Write the terms', `# ${title}`);
      const ofTurtle = await run({ [`${PLANS}/work-plan.ttl`]: turtle });

      expect(ofTurtle.exitCode).toBe(0);
      expect(asPage(ofTurtle)).toStrictEqual(
        asPage(await run({ [`${PLANS}/work-plan.md`]: page })),
      );
    },
  );

  it('may have no summary, as a page may', async () => {
    const text = workPlanTurtle().replace('p:summary "They are written down."', 'p:place 1');
    const { exitCode, errors } = await run({ ...everyLevel, [`${PLANS}/a.ttl`]: text });

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });

  it.each(['Vision', 'Initiative', 'StrategicPlan', 'DeliveryPlan', 'WorkPlan', 'JobCard'])(
    'passes where it is a %s and each statement is read as it stands',
    async (level) => {
      const { exitCode, errors } = await run({
        ...everyLevel,
        [`${PLANS}/a.ttl`]: planTurtle({ level }),
      });

      expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
    },
  );

  it.each([
    ['the version of an agreement on the plan', { version: 'p:agreesTo' }, 'agreesTo'],
    ['the kind of a job on a proof', { kind: 'p:workKind' }, 'workKind'],
    [
      'the version of a plan on an agreement',
      { agreement: 'p:agreedAt "2026-01-01T09:00:00Z"^^xsd:dateTime ; p:hasVersion :nine' },
      'hasVersion',
    ],
    [
      'the time of a wording on an agreement',
      { agreement: 'p:agreesTo :nine ; p:saidAt "2026-01-01T09:00:00Z"^^xsd:dateTime' },
      'saidAt',
    ],
    [
      'two properties that have one word',
      { agreement: 'p:agreesTo :nine ; p:hasVersion :ten' },
      'hasVersion',
    ],
  ])('is refused with %s, and names what would be read as another', async (_, parts, property) => {
    const { exitCode, errors } = await run({
      ...everyLevel,
      [`${PLANS}/a.ttl`]: planTurtle(parts),
    });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain(`${PLANS}/a.ttl: `);
    expect(errors.join('\n')).toContain(`Not read as written: <${PLAN}${property}> `);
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
    expect(ofTurtle.output.join('\n')).not.toMatch(/Line \d/u);
    expect(ofPage.output.join('\n')).toMatch(/Line \d/u);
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

  it('is named where it cannot be read, though its folder is left out, and the folder is not called empty', async () => {
    const { exitCode, output, errors } = await run({
      [LISTS]: listsWith('docs/tries/'),
      '/alpha/docs/tries/a.ttl': `<${PLAN_BASE}a> a <${PLAN}WorkPlan>`,
    });

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n').split('\n')).toStrictEqual([
      expect.stringMatching(/^bad-turtle: .*\/docs\/tries\/a\.ttl: .*on line 1/u),
    ]);
  });

  it('is refused behind a symbolic link, as a page is', async () => {
    const { exitCode, errors } = await run({}, [], ['/alpha/docs/a.ttl']);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^link: .*\/alpha\/docs\/a\.ttl/u);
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
