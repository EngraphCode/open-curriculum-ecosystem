/** Proves, from source and with both engines, that a file with a fault is read as far as it goes, and what is told of it. */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import { loadFrontMatter, type PlanText } from '@oaknational/graph-ingest/front-matter';
import { unwrap, unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology, type RunSet } from './build-graph.js';
import { checkPlans, type PlanCheck, type PlanFault } from './check-plans.js';
import { formsOf } from './forms.js';
import { inOrder } from './in-order.js';
import { NO_LISTS } from './list-facts.js';
import {
  CRITERION,
  DELIVERY_PLAN,
  NO_PLACES,
  NOW,
  ontologyFiles,
  WORK_PLAN,
} from './test-helpers/samples.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

const VISION = '01900000-0000-7000-8000-0000000000f1';
const SERVES_VISION = `serves: ${VISION}\n`;

/** A plan with a title and a summary, and these fields beside them. */
const planText = (id: string, type: string, fields = ''): string =>
  `---\nid: ${id}\ntype: ${type}\ntitle: ${type} ${id.slice(-2)}\n${fields}---\n\n# ${type} ${id.slice(-2)}\n\nIt is a plan.\n`;

const inAlpha = (path: string, text: string) => ({ repository: 'alpha', path, text });

const vision = inAlpha('vision.md', planText(VISION, 'DeliveryPlan'));
/** The plan between the two others, with more fields. */
const initiative = (fields: string, path = 'initiative.md') =>
  inAlpha(path, planText(DELIVERY_PLAN, 'DeliveryPlan', fields));
const below = inAlpha('work.md', planText(WORK_PLAN, 'WorkPlan', `serves: ${DELIVERY_PLAN}\n`));
/** A plan with no link to any other. */
const apart = inAlpha('apart.md', planText('01900000-0000-7000-8000-0000000000f2', 'WorkPlan'));
const GONE = '01900000-0000-7000-8000-0000000000f3';
/** The plan between the two others, of which the text gives no id any more. */
const withNoId = inAlpha(
  'initiative.md',
  '---\ntype: DeliveryPlan\n---\n\n# It was here\n\nIt has no id.\n',
);
const lost = { ...withNoId, idBefore: DELIVERY_PLAN };
const NO_PLAN = { name: 'no-plan', message: 'It is no plan as it stands.' };

/** The same file with an entry, which has the same address in each file that is given it. */
const withEntry = <T>(file: T) => ({
  ...file,
  setAside: [
    quad(
      namedNode(`${PLAN_BASE}01900000-0000-7000-8000-0000000000e1`),
      namedNode(`${PLAN}text`),
      literal('It is an entry.'),
    ),
  ],
});

/** The same plan with a criterion, which has the same id in each plan that is given it. */
const withCriterion = (file: PlanText) => ({
  ...file,
  text: file.text.replace(
    '\n---\n',
    `\ncriteria:\n  - id: ${CRITERION}\n    text: It is so\n---\n`,
  ),
});

/** A rule as a query, with its message as SPARQL has it. */
const ruleOf = (name: string, severity: string, where: string, message = '"found"') => ({
  path: `${name}.rq`,
  text: `PREFIX plan: <${PLAN}> PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:${severity} AS ?severity) (${message} AS ?message) WHERE { ${where} }`,
});

/** A rule on each plan of today. */
const query = (name: string, severity: string, body: string) =>
  ruleOf(name, severity, `?subject plan:title ?title . ${body}`);

/** As the rule of the ontology: each plan has a way up to the vision. */
const PATH_TO_VISION = query(
  'path-to-vision',
  'Violation',
  `FILTER(?subject != <${PLAN_BASE}${VISION}>) FILTER NOT EXISTS { ?subject plan:serves+ <${PLAN_BASE}${VISION}> }`,
);

const GONE_FROM_MAIN = ruleOf(
  'gone-from-main',
  'Violation',
  'GRAPH plan:onMain { ?subject plan:title ?was } FILTER NOT EXISTS { ?subject plan:title ?is }',
);

const ontologyWith = (ruleQueries: typeof ontologyFiles.ruleQueries, more = ontologyFiles) =>
  unwrapOrThrow(readOntology({ ...more, ruleQueries }));

/** What main held, where these were its files. */
const heldBy = async (files: readonly PlanText[]) =>
  unwrap(await loadFrontMatter(files, formsOf(ontologyWith([]))));

const CARRIES = `PREFIX plan: <${PLAN}> CONSTRUCT { ?above plan:carries ?below } WHERE { ?below plan:serves ?above }`;
/** The ontology with a relation that is derived from what other plans say, so that it is known also of a plan that stands in no file. */
const withCarries: typeof ontologyFiles = {
  ...ontologyFiles,
  terms: ontologyFiles.terms.map((file) =>
    file.path === 'planning.ttl'
      ? {
          ...file,
          text: `${file.text}plan:serves a owl:ObjectProperty . plan:carries a owl:ObjectProperty .`,
        }
      : file,
  ),
  versioned: [...ontologyFiles.versioned, { path: 'queries/relations/carries.rq', text: CARRIES }],
};
const CARRIED_BY_NONE = ruleOf(
  'carried-by-none',
  'Violation',
  '?subject plan:carries ?below . FILTER NOT EXISTS { ?subject plan:title ?title }',
);

const namesOf = (found: readonly PlanFault[]): readonly string[] =>
  found.map(({ rule, place }) => `${rule} at ${place}`).toSorted(inOrder);

/** What is not certain, each with the files that it may follow from. */
const doubtful = (found: PlanCheck['notCertain'] = []): readonly string[] =>
  found
    .map(({ rule, place, mayFollowFrom, asksForReview }) => {
      const files = mayFollowFrom.map((file) => file.place).join(' and ');
      return `${rule}${asksForReview === true ? ', for a review,' : ''} at ${place} from ${files}`;
    })
    .toSorted(inOrder);

/** What is told of a run, each error and each review by its rule and its file, in the order of the names. */
async function toldOf(run: Partial<RunSet>, ruleQueries = [PATH_TO_VISION], more = ontologyFiles) {
  const ontology = ontologyWith(ruleQueries, more);
  const set = { repositories: ['alpha'], plans: [], records: [], main: [], lists: NO_LISTS };
  const found = unwrapOrThrow(await checkPlans({ ...set, ...run }, ontology, NO_PLACES, NOW));
  const { faults, toReview, readInPart = [], leftOutWhole = [], linkedWithUnread = [] } = found;
  return {
    faults: namesOf(faults),
    toReview: namesOf(toReview),
    notCertain: doubtful(found.notCertain),
    readInPart: readInPart.map(({ place }) => place),
    leftOutWhole: leftOutWhole.map(({ place }) => place),
    linked: linkedWithUnread.map(({ place }) => place),
  };
}

describe('a file that has a fault', () => {
  it('with one field that is not known, is read for all its others, so that no plan below it is told that it has no path to the vision', async () => {
    const plans = [vision, initiative(`${SERVES_VISION}priority: 1\n`), below];

    expect(await toldOf({ plans })).toStrictEqual({
      faults: ['unknown-key at alpha/initiative.md'],
      toReview: [],
      notCertain: [],
      readInPart: ['alpha/initiative.md'],
      leftOutWhole: [],
      linked: ['alpha/vision.md', 'alpha/work.md'],
    });
  });

  it('and is a record, is read for the plans that lead to it, and its folder is none of plans', async () => {
    const record = {
      ...inAlpha('records/asked.md', planText(DELIVERY_PLAN, 'Request', 'priority: 1\n')),
      pathInGraph: 'asked.md',
      isRecord: true,
    };
    const rules = [
      query(
        'leads-to-nothing',
        'Violation',
        'FILTER NOT EXISTS { ?subject plan:serves/plan:title ?other }',
      ),
      query(
        'in-folder-of-plans',
        'Violation',
        '?run plan:readsPlansIn ?folder . FILTER(CONTAINS(STR(?folder), "records"))',
      ),
    ];

    expect(await toldOf({ plans: [below], records: [record] }, rules)).toStrictEqual({
      faults: ['unknown-key at alpha/records/asked.md'],
      toReview: [],
      notCertain: ['leads-to-nothing at alpha/records/asked.md from alpha/records/asked.md'],
      readInPart: ['alpha/records/asked.md'],
      leftOutWhole: [],
      linked: ['alpha/work.md'],
    });
  });

  it('makes what the rules find in it and in what is linked with it not certain, and nothing else', async () => {
    const plans = [vision, initiative(`${SERVES_VISION}priority: 1\n`), below, apart];
    const each = [query('each', 'Violation', ''), query('each-to-review', 'Warning', '')];

    expect(await toldOf({ plans }, each)).toMatchObject({
      faults: ['each at alpha/apart.md', 'unknown-key at alpha/initiative.md'],
      toReview: ['each-to-review at alpha/apart.md'],
      notCertain: ['initiative', 'vision', 'work']
        .flatMap((name) => [
          `each at alpha/${name}.md from alpha/initiative.md`,
          `each-to-review, for a review, at alpha/${name}.md from alpha/initiative.md`,
        ])
        .toSorted(inOrder),
    });
  });

  it('and is mended, leaves nothing that is not certain', async () => {
    const plans = [vision, initiative(SERVES_VISION), below, apart];
    const each = [PATH_TO_VISION, query('each-to-review', 'Warning', '')];
    const { faults, toReview, notCertain } = await toldOf({ plans }, each);

    expect(faults).toStrictEqual(['path-to-vision at alpha/apart.md']);
    expect(toReview).toHaveLength(4);
    expect(notCertain).toStrictEqual([]);
  });

  it.each<[string, Partial<RunSet>]>([
    [
      'it is no plan as it stands',
      { plans: [vision, below], unread: [{ ...lost, error: NO_PLAN }] },
    ],
    ['the loader refuses it', { plans: [vision, lost, below] }],
  ])(
    'and has lost the id that main has for it, is not missed by a link to it, where %s',
    async (_, run) => {
      const { faults, notCertain } = await toldOf(run);

      expect(faults).toHaveLength(1);
      expect(faults).not.toContain('links-nowhere at alpha/work.md');
      expect(notCertain).toStrictEqual([
        'path-to-vision at alpha/work.md from alpha/initiative.md',
      ]);
    },
  );

  it('and gives no id, and main knew none, makes each link to no file and what is below it not certain', async () => {
    const plans = [vision, below, apart];
    const main = [await heldBy([vision, inAlpha('gone.md', planText(GONE, 'WorkPlan'))])];
    const rules = [PATH_TO_VISION, GONE_FROM_MAIN];

    expect(
      await toldOf({ plans, main, unread: [{ ...withNoId, error: NO_PLAN }] }, rules),
    ).toMatchObject({
      faults: ['no-plan at alpha/initiative.md', 'path-to-vision at alpha/apart.md'],
      notCertain: [
        `gone-from-main at in no plan (${PLAN_BASE}${GONE}) from alpha/initiative.md`,
        'links-nowhere at alpha/work.md from alpha/initiative.md',
        'path-to-vision at alpha/work.md from alpha/initiative.md',
      ],
    });
  });

  it('is not needed for a link that leads nowhere to be an error, where every file is whole', async () => {
    expect(await toldOf({ plans: [vision, below] })).toMatchObject({
      faults: ['links-nowhere at alpha/work.md', 'path-to-vision at alpha/work.md'],
      notCertain: [],
    });
  });

  it('hides no error of a plan that is gone from main, though no other plan names that one', async () => {
    const gone = inAlpha('gone.md', planText(WORK_PLAN, 'WorkPlan'));
    const plans = [vision, initiative(`serves: ${WORK_PLAN}\npriority: 1\n`)];
    const main = [await heldBy([vision, initiative(''), gone])];
    const rules = [GONE_FROM_MAIN, query('each', 'Violation', '')];
    const { faults } = await toldOf({ plans, main }, rules);

    expect(faults.filter((fault) => !/^(?:unknown-key|links-nowhere) /u.test(fault))).toStrictEqual(
      ['each at alpha/vision.md', 'gone-from-main at alpha/initiative.md'],
    );
  });

  it('is told as not certain what is found of a part that main had in another file', async () => {
    const plans = [vision, withCriterion(initiative(`${SERVES_VISION}priority: 1\n`))];
    const main = [await heldBy([withCriterion(vision)])];
    const onPart = ruleOf('on-part', 'Violation', '?plan plan:hasCriterion ?subject');

    expect(await toldOf({ plans, main }, [onPart])).toMatchObject({
      faults: ['unknown-key at alpha/initiative.md'],
      notCertain: ['on-part at alpha/initiative.md from alpha/initiative.md'],
    });
  });

  it('hides no fault of a rule whose query gives a row about it that cannot be filled', async () => {
    const plans = [vision, initiative(`${SERVES_VISION}priority: 1\n`)];
    const notFilled = ruleOf('not-filled', 'Violation', '?subject plan:title ?title', '1');

    expect(await toldOf({ plans }, [notFilled])).toMatchObject({
      faults: [
        'not-filled at alpha/initiative.md',
        'not-filled at alpha/vision.md',
        'unknown-key at alpha/initiative.md',
      ],
    });
  });

  it.each([
    ['is read where it is Markdown', 'initiative.md', [], ['alpha/initiative.md'], []],
    [
      'stays out where it is Turtle with no page',
      'initiative.ttl',
      ['path-to-vision at alpha/work.md from alpha/initiative.ttl'],
      [],
      ['alpha/initiative.ttl'],
    ],
  ])(
    'and is known from the start not to be a plan, %s',
    async (_, path, notCertain, readInPart, leftOutWhole) => {
      const unread = [{ ...initiative(SERVES_VISION, path), error: NO_PLAN }];

      expect(await toldOf({ plans: [vision, below], unread })).toMatchObject({
        faults: [`no-plan at alpha/${path}`],
        notCertain,
        readInPart,
        leftOutWhole,
      });
    },
  );

  it.each([
    ['has that fault alone', ''],
    ['has another fault too', 'priority: 1\n'],
  ])('stays out whole where its id is that of another file, and it %s', async (_, more) => {
    const plans = [vision, initiative(`${SERVES_VISION}${more}`), initiative('', 'copy.md'), below];
    const { notCertain, readInPart } = await toldOf({ plans });

    expect(notCertain).toContain(
      'path-to-vision at alpha/work.md from alpha/copy.md and alpha/initiative.md',
    );
    expect(readInPart).toStrictEqual([]);
  });

  const withPriority = initiative(`${SERVES_VISION}priority: 1\n`);
  const copy = initiative(SERVES_VISION, 'copy.md');
  const withMore = (more: string) => {
    const file = initiative(SERVES_VISION);
    return { ...file, text: `${file.text}${more}` };
  };

  it.each<[string, Partial<RunSet>]>([
    ['a heading that is not known', { plans: [vision, withMore('\n## Wrong\n\nIt is.\n'), copy] }],
    ['HTML', { plans: [vision, withMore('\n<div>It is.</div>\n'), copy] }],
  ])(
    'and has %s, hides no other file with its id, of which neither is believed',
    async (_, run) => {
      const { plans = [] } = run;
      const { faults, notCertain, readInPart, leftOutWhole } = await toldOf({
        ...run,
        plans: [...plans, below],
      });

      expect(faults.filter((fault) => !fault.endsWith('at alpha/initiative.md'))).toStrictEqual([
        'duplicate-id at alpha/copy.md',
      ]);
      expect(notCertain).toContain(
        'path-to-vision at alpha/work.md from alpha/copy.md and alpha/initiative.md',
      );
      expect(faults).toContain('duplicate-id at alpha/initiative.md');
      expect(readInPart).toStrictEqual([]);
      expect(leftOutWhole).toStrictEqual(['alpha/copy.md', 'alpha/initiative.md']);
    },
  );

  it.each<[string, Partial<RunSet>]>([
    [
      'the id of a part',
      { plans: [withCriterion(vision), withCriterion(withMore('\n## Wrong\n\nIt is.\n'))] },
    ],
    ['an entry', { plans: [withEntry(vision), withEntry(withPriority)] }],
  ])('hides no other file that has %s of it', async (_, run) => {
    const { faults } = await toldOf(run, []);

    expect(faults.filter((fault) => fault.startsWith('duplicate-id'))).toStrictEqual([
      'duplicate-id at alpha/initiative.md',
      'duplicate-id at alpha/vision.md',
    ]);
  });

  it('takes no id from a plan that went from its path to another file', async () => {
    const text = '---\ntype: DeliveryPlan\n---\n\n# It was moved\n\nIt has no id.\n';
    const old = { ...inAlpha('old.md', text), idBefore: DELIVERY_PLAN };
    const plans = [vision, old, initiative(SERVES_VISION), below];
    const { faults, leftOutWhole } = await toldOf({ plans });

    expect(faults).toStrictEqual(['bad-id at alpha/old.md']);
    expect(leftOutWhole).toStrictEqual(['alpha/old.md']);
  });

  it.each<[string, Partial<RunSet>]>([
    [
      'the id of a plan that can be read',
      {
        plans: [vision, initiative('', 'copy.md'), below],
        unread: [{ ...initiative(SERVES_VISION), error: NO_PLAN }],
      },
    ],
    [
      'the id of a file of which nothing can be read',
      {
        plans: [vision, withPriority, below],
        unread: [
          { repository: 'alpha', path: 'copy.ttl', idBefore: DELIVERY_PLAN, error: NO_PLAN },
        ],
      },
    ],
    ['an entry of another plan', { plans: [withEntry(vision), withEntry(withPriority), below] }],
  ])('stays out whole where it gives %s', async (_, run) => {
    const { notCertain, readInPart } = await toldOf(run);

    expect(notCertain.join('\n')).toContain('path-to-vision at alpha/work.md from ');
    expect(readInPart).toStrictEqual([]);
  });
});

describe('what is found of a plan that stands in no file that was read', () => {
  const inNoPlan = `carried-by-none at in no plan (${PLAN_BASE}${DELIVERY_PLAN})`;
  const ofTurtle = { ...initiative(SERVES_VISION, 'initiative.ttl'), error: NO_PLAN };

  it.each([
    ['its id is known', ofTurtle, [vision]],
    ['main has it too', ofTurtle, [vision, initiative('')]],
    ['it gives no id', { ...withNoId, path: 'initiative.ttl', error: NO_PLAN }, [vision]],
  ])(
    'is not certain where a file that names it is linked with one that is not read, and %s',
    async (_, file, held) => {
      const run = { plans: [below], unread: [file], main: [await heldBy(held)] };
      const { faults, notCertain } = await toldOf(run, [CARRIED_BY_NONE], withCarries);

      expect(faults).toStrictEqual(['no-plan at alpha/initiative.ttl']);
      expect(notCertain).toContain(`${inNoPlan} from alpha/initiative.ttl`);
    },
  );

  it.each<[string, Partial<RunSet>]>([
    ['every file is read', {}],
    [
      'the file that is not read has no link to one that names it',
      { unread: [{ ...apart, path: 'apart.ttl', error: NO_PLAN }] },
    ],
  ])('is an error where %s', async (_, run) => {
    const { faults, notCertain } = await toldOf(
      { plans: [below], ...run },
      [CARRIED_BY_NONE],
      withCarries,
    );

    expect(faults).toContain(inNoPlan);
    expect(notCertain).toStrictEqual([]);
  });
});
