/** Proves, from source and over a tree in memory, how the command reads a plan. */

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
import { deliveryPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf, withNoDrive, withSlashes } from './test-helpers/tree.js';
import { pageAsRead, pageFromTurtle } from './turtle-page.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

type Tree = Readonly<Record<string, string>>;

const LISTS = '/alpha/.agent/plans/repositories.json';
const PLANS = '/alpha/.agent/plans/tiers';
const DELIVERY = `${PLANS}/delivery-plan.ttl`;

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

const LISTED = JSON.stringify({ read_with: ['alpha'] });

const alpha: Tree = {
  ...ontologyTree,
  [LISTS]: LISTED,
  [DELIVERY]: deliveryPlanTurtle,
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
  return { ...result, errors: result.errors.map(withNoDrive), written };
}

const PLACES = [
  ['in the folder of plans', `${PLANS}/work-plan.ttl`],
  ['elsewhere in the checkout', '/alpha/docs/work-plan.ttl'],
];

/** The lines on the files that could not be read. */
const unreadIn = ({ output }: CommandResult): readonly string[] =>
  output.filter((line) => /: bad-(?:turtle|plan): /u.test(line)).map(withNoDrive);

describe('a plan in Turtle', () => {
  it.each(PLACES)('is read and spoken of, %s', async (_, file) => {
    const { exitCode, output } = await run({ [file]: workPlanTurtle() }, ['--map']);

    expect(exitCode).toBe(0);
    expect(output).toContain(`  - Write the terms (${file.slice(1)})`);
  });

  it.each(PLACES)('is held to the rules, %s', async (_, file) => {
    const { exitCode, output } = await run({ [file]: workPlanTurtle('reading') });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(/work-plan\.ttl\) at .*: proof-kind: /u);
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
    ['no comment', 'p:title "Write the terms" ;', 0],
    ['the mark of one in a text', 'p:title "Write # 2: the terms" ;', 0],
    ['one on a line of its own', '# Agreed.\n  p:title "Write the terms" ;', 1],
    ['one with no space', '#Agreed.\n  p:title "Write the terms" ;', 1],
    ['one that ends a line', 'p:title "Write the terms" ; # Agreed.', 1],
    ['three', '# One.\n  #\n  p:title "Write the terms" ; # Two: "three".', 3],
  ])('is counted with its comments, where it has %s', async (_, title, count) => {
    const ontology = unwrap(readOntology(ontologyFiles));
    const text = workPlanTurtle().replace('p:title "Write the terms" ;', title);
    const { page: terms } = planWordsOf(ontology);
    const page = unwrap(await pageAsRead({ path: 'a.ttl', text }, terms, 'a.ttl'));
    const files = [{ repository: 'alpha', path: 'a.ttl', text: page?.text ?? '' }];
    const { quads } = unwrap(
      await loadFrontMatter(files, { ...formsOf(ontology), isPartOfSet: true }),
    );

    expect(
      quads
        .filter(({ predicate }) => predicate.value === `${PLAN}frontMatterCommentCount`)
        .map(({ object }) => object.value),
    ).toStrictEqual([String(count)]);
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
  ])('is an error by its path, where a file %s', async (_, file, text, name, words) => {
    const result = await run({ [file]: text });

    expect(result).toMatchObject({ exitCode: 1, errors: [] });
    expect(unreadIn(result)).toStrictEqual([
      expect.stringContaining(`- ${file.slice(1)}: ${name}: ${file}: `),
    ]);
    expect(unreadIn(result)[0]).toContain(words);
  });

  it('is named with every other that cannot be read, wherever each lies', async () => {
    const result = await run({
      [`${PLANS}/work/a.ttl`]: 'a b',
      [`${PLANS}/work/b.ttl`]: `<${PLAN_BASE}a> <${PLAN}title> "A" .`,
      '/alpha/docs/c.ttl': workPlanTurtle().replace(
        '"Write the terms"',
        String.raw`"Write\nthe terms"`,
      ),
    });

    expect(result.exitCode).toBe(1);
    expect(unreadIn(result)).toStrictEqual([
      expect.stringMatching(/\/work\/a\.ttl: bad-turtle: /u),
      expect.stringMatching(/\/work\/b\.ttl: bad-plan: .*It holds no plan/u),
      expect.stringMatching(/\/docs\/c\.ttl: bad-plan: .* is to be one line/u),
    ]);
  });

  it.each(['Write `the` terms', 'Write *the* terms'])('may have the title "%s"', async (title) => {
    const files = {
      [`${PLANS}/work-plan.ttl`]: workPlanTurtle().replace('Write the terms', title),
    };
    const { exitCode, output } = await run(files, ['--map']);

    expect(exitCode).toBe(0);
    expect(output.join('\n')).toContain(title);
  });

  it('may have no summary', async () => {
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
    const result = await run({
      ...everyLevel,
      [`${PLANS}/a.ttl`]: planTurtle(parts),
    });

    expect(result.exitCode).toBe(1);
    expect(unreadIn(result)).toStrictEqual([expect.stringContaining(`${PLANS}/a.ttl: `)]);
    expect(unreadIn(result)[0]).toContain(`Not read as written: <${PLAN}${property}> `);
  });

  it('is refused with each property that would be read as another, however many they are', async () => {
    const result = await run({
      ...everyLevel,
      [`${PLANS}/a.ttl`]: planTurtle({
        version: 'p:agreesTo',
        kind: 'p:workKind',
        agreement: 'p:saidAt "2026-01-01T09:00:00Z"^^xsd:dateTime ; p:hasVersion :nine',
      }),
    });
    const [notRead = ''] = unreadIn(result)[0]?.split(' Read, and not written: ') ?? [];
    const each = ['agreesTo', 'workKind', 'saidAt', 'hasVersion'];

    expect(each.filter((name) => notRead.includes(`<${PLAN}${name}> `))).toStrictEqual(each);
  });

  it('is refused with the whole of a text that is not read as written', async () => {
    const said = `Nobody stated it, ${'and nobody knows of it, '.repeat(9)}to this day.`;
    const result = await run({
      [`${PLANS}/a.ttl`]: workPlanTurtle('test', String.raw`Written.\n\n## Intent\n\n${said}`),
    });

    expect(unreadIn(result)[0]).toContain(`<${PLAN}intent> "${said}" of <`);
  });

  it.each([
    ['a term with no word', 'p:colour "red"', 'colour is not a field here'],
    [
      'a heading that the program works out',
      'p:pageHeading "Two"',
      'page_heading is added by the program: leave it out',
    ],
  ])('is refused for %s', async (_, statement, words) => {
    const turtle = `${workPlanTurtle()} :${WORK_PLAN} ${statement} .`;
    const { exitCode, output } = await run({ [`${PLANS}/work-plan.ttl`]: turtle });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(words);
    expect(output.join('\n')).not.toMatch(/Line \d/u);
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

  it('is judged in the folder in which old pages are passed over, as it is anywhere', async () => {
    const two = `${workPlanTurtle()} :two a p:DeliveryPlan .`;
    const result = await run({ '/alpha/records/non-compliant-plans/a.ttl': two });

    expect(result.exitCode).toBe(1);
    expect(unreadIn(result)).toStrictEqual([
      expect.stringMatching(/non-compliant-plans\/a\.ttl: bad-plan: .*2 plans/u),
    ]);
  });

  it('is named where it cannot be read, though its folder is passed over', async () => {
    const result = await run({
      '/alpha/records/non-compliant-plans/a.ttl': `<${PLAN_BASE}a> a <${PLAN}WorkPlan>`,
    });

    expect(result.exitCode).toBe(1);
    expect(unreadIn(result)).toStrictEqual([
      expect.stringMatching(/\/records\/non-compliant-plans\/a\.ttl: bad-turtle: .*on line 1/u),
    ]);
  });

  it('is refused behind a symbolic link', async () => {
    const { exitCode, output } = await run({}, [], ['/alpha/docs/a.ttl']);

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(/^- alpha\/docs\/a\.ttl: link: /mu);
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
