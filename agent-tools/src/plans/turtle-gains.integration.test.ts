/** Proves that a plan whose gains are data is read as the same plan with a block: its page, its marks, its answers and its stamp. */

import { loadFrontMatter } from '@oaknational/graph-ingest/front-matter';
import { unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { buildGraph, readOntology } from './build-graph.js';
import { runPlansCommand } from './command.js';
import { formsOf } from './forms.js';
import { marksOf } from './marks.js';
import { planWordsOf } from './plan-words.js';
import { stampTurtle } from './stamp-turtle.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import {
  CRITERION,
  DELIVERY_PLAN,
  deliveryPlanText,
  NO_PLACES,
  NOW,
  ontologyFiles,
  shapesFile,
  WORK_PLAN,
} from './test-helpers/samples.js';
import { deliveryPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf } from './test-helpers/tree.js';
import { pageAsRead, pageFromTurtle } from './turtle-page.js';
import { PLAN, PLAN_BASE, VERSION_BASE } from './vocabulary.js';

const PLANS = '/alpha/.agent/plans/tiers';
const LISTS = JSON.stringify({
  read_with: ['alpha'],
});
const OTHER_PLAN = '01900000-0000-7000-8000-0000000000b2';
/** The ids of the two gains of the plan, and of the two entries of a text of the first. */
const G1 = '01900000-0000-7000-8000-0000000000a1';
const G2 = '01900000-0000-7000-8000-0000000000a2';
const W1 = '01900000-0000-7000-8000-0000000000a3';
const W2 = '01900000-0000-7000-8000-0000000000a4';

const TERMS = `
plan:whoGains rdfs:label "Who gains"@en ; rdfs:subPropertyOf plan:section .
plan:Gain a owl:Class .
plan:hasGain a owl:ObjectProperty .
plan:gainNotRead a owl:DatatypeProperty .
plan:who a owl:DatatypeProperty .
plan:when a owl:DatatypeProperty .
plan:value a owl:DatatypeProperty .
plan:happened a owl:DatatypeProperty .
plan:notYet a owl:DatatypeProperty .
`;

const GAIN_SHAPES = shapesFile(
  'gain.ttl',
  `
rule:gain-value a sh:PropertyShape ;
  sh:targetClass plan:Gain ; sh:path plan:value ; sh:minCount 1 ; sh:message "it has no value" .
rule:gain-no-other a sh:NodeShape ;
  sh:targetClass plan:Gain ; sh:closed true ;
  sh:ignoredProperties ( rdf:type plan:who plan:when plan:value plan:happened plan:notYet ) ;
  sh:message "it has another field" .
`,
);

const context = {
  ...ontologyFiles.context,
  text: ontologyFiles.context.text.replace('"Intent":', `"Who gains":"${PLAN}whoGains","Intent":`),
};
const files = {
  ...ontologyFiles,
  context,
  terms: ontologyFiles.terms.map(({ path, text }) => ({
    path,
    text: path === 'planning.ttl' ? `${text}${TERMS}` : text,
  })),
};
const ontology = unwrap(readOntology(files));
const { page: terms } = planWordsOf(ontology);

const planWith = (gains: string, id = WORK_PLAN): string => `
@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
:${id} a p:WorkPlan ;
  p:title "Write the terms" ;
  p:serves :${DELIVERY_PLAN} ;
  p:agreedAt "2026-01-01T09:00:00Z"^^xsd:dateTime ;
  p:summary "They are written down." .
${gains}
`;

const BLOCK = planWith(String.raw`
:${WORK_PLAN} p:whoGains "- **A member**\n  - **When:** It is late, and it rains.\n  - **Value:** See which drills are in.\n  - **Not yet:** The page is new.\n- **An *agent* here**\n  - **When:** Nobody answers.\n  - **Value:** Go on.\n  - **Happened:** Nine came." .
`);

const SECOND = `
:${G2} a p:Gain ; p:place 2 ; p:who "An *agent* here" ; p:when "Nobody answers." ; p:value "Go on." ; p:happened "Nine came." .
`;

const GAINS = planWith(`${SECOND}
:${WORK_PLAN} p:hasGain :${G2} , :${G1} .
:${G1} a p:Gain ; p:place 1 ; p:who "A member" ; p:when "It is late, and it rains." ;
  p:value "See which drills are in." ; p:notYet "The page is new." .
`);

const IN_ENTRIES = planWith(`${SECOND}
:${WORK_PLAN} p:hasGain :${G1} , :${G2} .
:${G1} a p:Gain ; p:place 1 ; p:who "A member" ; p:value "See which drills are in." ; p:notYet "The page is new." .
:${W2} a p:Entry ; p:entryOf :${G1} ; p:ofField p:when ; p:place 2 ; p:layoutBefore " " ; p:text "and it rains." .
:${W1} a p:Entry ; p:entryOf :${G1} ; p:ofField p:when ; p:place 1 ; p:text "It is late," .
`);

const FORMS: readonly (readonly [string, string])[] = [
  ['whole', GAINS],
  ['in entries', IN_ENTRIES],
];

const fileOf = (text: string) => ({ path: 'work-plan.ttl', text });

const read = async (text: string) =>
  unwrap(await pageAsRead(fileOf(text), terms, '/alpha/work-plan.ttl'));

const marks = async (text: string) => {
  const page = await read(text);
  const loaded = [{ repository: 'alpha', path: 'work-plan', text: page?.text ?? '' }];
  return marksOf(
    unwrap(await loadFrontMatter(loaded, { ...formsOf(ontology), isPartOfSet: true })),
    ontology.markTerms,
  );
};

type Tree = Readonly<Record<string, string>>;

/** What the command says of the plan, with these files too, and with these on main. */
const answers = async (text: string, more: Tree = {}, onMain: Tree = {}) => {
  const tree = {
    ...ontologyTree,
    ...Object.fromEntries(
      [context, ...files.terms].map((file) => [`/repo/${ONTOLOGY}/${file.path}`, file.text]),
    ),
    [`/repo/${ONTOLOGY}/shapes/${GAIN_SHAPES.path}`]: GAIN_SHAPES.text,
    '/alpha/.agent/plans/repositories.json': LISTS,
    [`${PLANS}/delivery-plan.ttl`]: deliveryPlanTurtle,
    [`${PLANS}/work-plan.ttl`]: text,
    ...more,
  };
  return runPlansCommand({
    argv: ['--root', `alpha=${PLANS}`],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(tree), writeFile: async () => undefined },
    runGit: gitOver({ tops: ['/alpha/'], files: tree, onMain }),
  });
};

/** What the graph says of the gains of the plan. */
const gainsInGraph = async (text: string) => {
  const page = await read(text);
  const plan = { repository: 'alpha', ...page, path: 'work-plan.ttl', text: page?.text ?? '' };
  const { quads } = unwrap(
    await buildGraph(
      {
        repositories: ['alpha'],
        plans: [{ repository: 'alpha', path: 'delivery-plan.md', text: deliveryPlanText }, plan],
        records: [],
        main: [],
        lists: { today: [], onMain: [] },
      },
      ontology,
      NO_PLACES,
    ),
  );
  const own = new Set(
    quads
      .filter(({ predicate }) => predicate.value === `${PLAN}hasGain`)
      .map(({ object }) => object.value),
  );
  return quads
    .filter(({ subject, object }) => own.has(subject.value) || own.has(object.value))
    .map(({ subject, predicate, object }) =>
      [subject, predicate, object].map(({ value }) => value.replace(/^.*[#/](?=.)/u, '')).join(' '),
    );
};

describe.each(FORMS)('a plan whose gains are data, with their texts %s,', (_form, text) => {
  it('has the page of the same plan with a block, today and as main held it', async () => {
    const block = await read(BLOCK);

    expect(block?.text).toContain('## Who gains\n\n- **A member**\n  - **When:** It is late');
    expect((await read(text))?.text).toBe(block?.text);
    expect(unwrap(pageFromTurtle(fileOf(text), terms, 'work-plan.ttl'))?.text).toBe(block?.text);
  });

  it('has the marks of the same plan with a block', async () => {
    expect(await marks(text)).toStrictEqual(await marks(BLOCK));
  });

  it('gives the answers of the same plan with a block', async () => {
    const given = await answers(text);

    expect(given).toMatchObject({ exitCode: 0, errors: [] });
    expect(given).toStrictEqual(await answers(BLOCK));
  });

  it.each([
    ['a who', 'A member', 'A nember'],
    ['a when', 'and it rains.', 'and it reins.'],
    ['a value', 'Go on.', 'Go in.'],
    ['what happened', 'Nine came.', 'Nine cane.'],
  ])('has another mark where one letter of %s is another', async (_, from, to) => {
    expect(text).toContain(from);
    const [before, after] = [await marks(text), await marks(text.replace(from, to))];
    const address = PLAN_BASE + WORK_PLAN;

    expect(after.get(address)?.text).not.toBe(before.get(address)?.text);
    expect(after.get(address)?.agreement).not.toBe(before.get(address)?.agreement);
  });

  it('has each gain in the graph once, by the address that it has in the file', async () => {
    const stated = await gainsInGraph(text);

    expect(stated).toHaveLength(new Set(stated).size);
    expect(stated).toStrictEqual(
      expect.arrayContaining([
        `${WORK_PLAN} hasGain ${G1}`,
        `${WORK_PLAN} hasGain ${G2}`,
        `${G1} when It is late, and it rains.`,
        `${G2} value Go on.`,
      ]),
    );
    expect(stated.filter((one) => one.includes('hasGain'))).toHaveLength(2);
  });
});

/** The plan with its first gain at the address that the program makes for the first of the plan with this id. */
const withFirstAt = (id: string): string =>
  GAINS.replaceAll(`:${G1}`, `<${PLAN_BASE}${id}/gain/1>`);

describe('a plan whose gains are data', () => {
  it('has the address of a gain that an entry of it names', async () => {
    expect(await gainsInGraph(IN_ENTRIES)).toContain(`${W1} entryOf ${G1}`);
  });

  it.each([
    ['lacks a value', 'p:value "Go on." ;', '', 'gain-value: it has no value'],
    [
      'says something else',
      'p:value "Go on." ;',
      'p:value "Go on." ; p:valeu "On." ;',
      'gain-no-other: it has another field',
    ],
  ])(
    'is refused by the rule, with its file and the gain, where one %s',
    async (_, from, to, told) => {
      expect(GAINS).toContain(from);
      const { exitCode, output } = await answers(GAINS.replace(from, to));

      expect(exitCode).toBe(1);
      expect(output.join('\n')).toContain(`work-plan.ttl) at ${G2}: ${told}`);
    },
  );

  it('is refused by its file where a gain could not be read as it is written', async () => {
    const { exitCode, output } = await answers(GAINS.replace('"Go on."', String.raw`"Go\non."`));

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(/^- alpha\/\S*work-plan\.ttl: bad-plan: .*on one line/mu);
  });

  it('is refused where another plan has one of its gains', async () => {
    const { exitCode, output } = await answers(GAINS, {
      [`${PLANS}/other-plan.ttl`]: planWith(
        `:${OTHER_PLAN} p:hasGain :${G1} . :${G1} a p:Gain ; p:place 1 ; p:who "A" ; p:value "See." .`,
        OTHER_PLAN,
      ),
    });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(`duplicate-id: The id ${G1} is taken by`);
  });

  it.each([
    ['a name', 'why-one'],
    ['the id that the program makes for a gain of a page', `${WORK_PLAN}/gain/1`],
  ])('is refused where the id of a gain is %s', async (_, id) => {
    const { exitCode, output } = await answers(GAINS.replaceAll(`:${G1}`, `<${PLAN_BASE}${id}>`));

    expect(exitCode).toBe(1);
    expect(output.filter((line) => line.includes('-id: '))).toStrictEqual([
      expect.stringMatching(
        /work-plan\.ttl: bad-id: This part of a plan has no UUIDv7 in lower case as its id\./u,
      ),
    ]);
    expect(output.join('\n')).toContain(` [${id}]`);
  });

  it('is refused for its id alone where that is the address that a block of another plan would give, since no gain is made for that plan', async () => {
    const made = `<${PLAN_BASE}${WORK_PLAN}/gain/1>`;
    const { output } = await answers(GAINS, {
      [`${PLANS}/other-plan.ttl`]: planWith(
        `:${OTHER_PLAN} p:hasGain ${made} . ${made} a p:Gain ; p:place 1 ; p:who "A" ; p:value "See." .`,
        OTHER_PLAN,
      ),
    });

    expect(output.filter((line) => line.includes('-id: '))).toStrictEqual([
      expect.stringContaining('/other-plan.ttl: bad-id: '),
    ]);
  });

  describe('beside a plan with a block, whose gains have addresses that are made', () => {
    const others = {
      [`${PLANS}/other-plan.ttl`]: planWith(
        `:${OTHER_PLAN} p:whoGains "- **A**\\n  - **Value:** See." .`,
        OTHER_PLAN,
      ),
    };

    it('is refused where one of its gains has such an address, and so is the other', async () => {
      const { exitCode, output } = await answers(withFirstAt(OTHER_PLAN), others);
      const told = output.join('\n');
      const taken = `duplicate-id: The id ${OTHER_PLAN}/gain/1 is taken by alpha/.agent/plans/tiers`;

      expect(exitCode).toBe(1);
      expect(told).toContain(`work-plan.ttl: ${taken}/other-plan.ttl as well.`);
      expect(told).toContain(`other-plan.ttl: ${taken}/work-plan.ttl as well.`);
    });
  });

  it('is refused by the rule where a gain has the address of its criterion, which loses its text', async () => {
    const { exitCode, output } = await answers(
      `${GAINS} :${WORK_PLAN} p:hasCriterion :${G1} . :${G1} p:text "The terms load" .`.replaceAll(
        `:${G1} `,
        `:${CRITERION} `,
      ),
    );

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(`at ${CRITERION}: gain-no-other: it has another field`);
  });
});

describe('a plan whose gains are data on main', () => {
  const onMain = {
    '.agent/plans/repositories.json': LISTS,
    '.agent/plans/tiers/delivery-plan.ttl': deliveryPlanTurtle,
    '.agent/plans/tiers/work-plan.ttl': GAINS,
  };

  const RULE = {
    [`/repo/${ONTOLOGY}/queries/rules/gain-changed.rq`]: `PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("its when was another" AS ?message)
WHERE {
  ?plan plan:hasGain ?subject . ?subject plan:when ?now .
  GRAPH plan:onMain { ?plan plan:hasGain ?subject . ?subject plan:when ?was }
  FILTER(?was != ?now)
}
`,
  };

  it('has the marks of today, until one letter of a gain is another', async () => {
    const rule = {
      [`/repo/${ONTOLOGY}/queries/rules/mark-changed.rq`]: `PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("its mark was another" AS ?message)
WHERE {
  ?mark plan:markOf ?subject ; plan:textMark ?now .
  GRAPH plan:onMain { ?mark plan:textMark ?was }
  FILTER(?was != ?now)
}
`,
    };

    expect(await answers(GAINS, rule, onMain)).toMatchObject({ exitCode: 0, errors: [] });

    const { exitCode, output } = await answers(GAINS.replace('Go on.', 'Go in.'), rule, onMain);

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('mark-changed: its mark was another');
  });

  it('has each gain there under its own address, wherever it stood in the order', async () => {
    const turned = GAINS.replace('p:place 1', 'p:place 0')
      .replace('p:place 2', 'p:place 1')
      .replace('p:place 0', 'p:place 2');

    expect(await answers(turned, RULE, onMain)).toMatchObject({ exitCode: 0, errors: [] });

    const { exitCode, output } = await answers(
      turned.replace('Nobody answers.', 'Somebody does.'),
      RULE,
      onMain,
    );

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(`at ${G2}: gain-changed: its when was another`);
    expect(output.join('\n')).not.toContain(`at ${G1}`);
  });
});

/** The ontology with a version that is an address, as the real context has it. */
const versioned = unwrap(
  readOntology({
    ...files,
    context: {
      ...context,
      text: context.text.replace(
        `"version":"${PLAN}hasVersion"`,
        `"version":{"@id":"${PLAN}hasVersion","@type":"@id","@context":{"@base":"${VERSION_BASE}"}}`,
      ),
    },
  }),
);

const stamped = async (text: string) => {
  const mint = { now: Date.parse(NOW), digits: (count: number) => '0'.repeat(count) };
  return unwrap(await stampTurtle({ repository: 'alpha', ...fileOf(text) }, mint, versioned));
};

describe('the stamp of a plan whose gains are data', () => {
  it('stays where nothing changed, and is another where one letter did, with all else as it was', async () => {
    const first = await stamped(GAINS);
    const VERSION = / ;\s+p:hasVersion <[^>]+>/u;

    expect(first).toMatch(VERSION);
    expect(first.replace(VERSION, '')).toBe(GAINS);
    expect(await stamped(first)).toBe(first);

    const changed = first.replace('Go on.', 'Go in.');
    const second = await stamped(changed);

    expect(second).not.toBe(changed);
    expect(second.replace(VERSION, '')).toBe(changed.replace(VERSION, ''));
  });

  it('names what is wrong where the level of the plan is not known, and a field is not', async () => {
    const text = GAINS.replace('a p:WorkPlan ;', 'a p:WorkPlam ; p:colour "red" ;');
    const mint = { now: Date.parse(NOW), digits: (count: number) => '0'.repeat(count) };
    const result = await stampTurtle({ repository: 'alpha', ...fileOf(text) }, mint, versioned);

    expect(
      unwrapErr(result)
        .map(({ message }) => message)
        .join('\n'),
    ).toContain('colour is not a field here');
  });
});
