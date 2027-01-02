/** Proves which files are named as linked with one that is left out, at any depth below it, and which are not, and which links to what stood in one are not called broken. */

import { namedNode, quad } from '@oaknational/graph-core/data-factory';
import { describe, expect, it } from 'vitest';

import type { PlanningGraph, RunSet } from './build-graph.js';
import { linkedWithLeftOut, withoutUnread } from './linked-with-unread.js';
import { NO_LISTS } from './list-facts.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

const idOf = (digit: number): string => `01900000-0000-7000-8000-00000000000${String(digit)}`;
const [VISION, INITIATIVE, STRATEGIC, DELIVERY, CRITERION, REPAIR, BESIDE] = [
  idOf(1),
  idOf(2),
  idOf(3),
  idOf(4),
  idOf(5),
  idOf(6),
  idOf(7),
];

const says = (subject: string, property: string, object: string) =>
  quad(
    namedNode(`${PLAN_BASE}${subject}`),
    namedNode(`${PLAN}${property}`),
    namedNode(`${PLAN_BASE}${object}`),
  );

/** A link of a plan to another, or to a criterion of one, by a part of the plan that has an id too. */
const link = (from: string, [by, to]: readonly [string, string], target: string) => [
  says(from, by, `${from}-link`),
  says(`${from}-link`, to, target),
];
const SERVES = ['serves', 'toPlan'] as const;
const RESTORES = ['restores', 'toCriterion'] as const;

const FILES: readonly (readonly [string, readonly string[]])[] = [
  ['vision.ttl', [VISION]],
  ['strategic.ttl', [STRATEGIC, `${STRATEGIC}-link`]],
  ['delivery.ttl', [DELIVERY, `${DELIVERY}-link`, CRITERION]],
  ['repair.ttl', [REPAIR, `${REPAIR}-link`]],
  ['beside.ttl', [BESIDE, `${BESIDE}-link`]],
];

/**
 * The files that are named, where the initiative is left out and the other plans have these links. The files
 * of the graph are these, among them the initiative where it was read in part.
 */
const namedWith = (stated: PlanningGraph['stated'], files = FILES): readonly string[] =>
  linkedIn(stated, files).map(({ place }) => place);

/** The same, with the files that each is linked with, where more files are left out. */
function linkedIn(stated: PlanningGraph['stated'], files = FILES, more: RunSet['unread'] = []) {
  const run: RunSet = {
    repositories: ['alpha'],
    plans: [],
    records: [],
    main: [],
    lists: NO_LISTS,
    unread: [
      {
        repository: 'alpha',
        path: 'initiative.ttl',
        error: { name: 'bad-turtle', message: 'It is not Turtle.' },
        text: `:${INITIATIVE} a p:Initiative ; p:serves :${VISION} . a b`,
        idBefore: INITIATIVE,
      },
      ...more,
    ],
  };
  const graph: PlanningGraph = {
    stated,
    quads: stated,
    derived: [],
    onMain: [],
    origins: new Map(
      files.flatMap(([path, ids]) =>
        ids.map((id) => [`${PLAN_BASE}${id}`, { repository: 'alpha', path }] as const),
      ),
    ),
    wholes: new Set(),
    words: new Map(),
  };
  return linkedWithLeftOut(run, run, graph);
}

describe('the files that are linked with one that is left out', () => {
  it('are those below it at any depth, by what they serve and by what they restore', () => {
    expect(
      namedWith([
        ...link(REPAIR, RESTORES, CRITERION),
        ...link(DELIVERY, SERVES, STRATEGIC),
        ...link(STRATEGIC, SERVES, INITIATIVE),
      ]),
    ).toStrictEqual([
      'alpha/delivery.ttl',
      'alpha/repair.ttl',
      'alpha/strategic.ttl',
      'alpha/vision.ttl',
    ]);
  });

  it('are the same where it was read in part, and it is not one of them', () => {
    const stated = [
      ...link(INITIATIVE, SERVES, VISION),
      ...link(STRATEGIC, SERVES, INITIATIVE),
      ...link(DELIVERY, SERVES, STRATEGIC),
    ];
    const inPart = ['initiative.ttl', [INITIATIVE, `${INITIATIVE}-link`]] as const;

    expect(namedWith(stated, [...FILES, inPart])).toStrictEqual([
      'alpha/delivery.ttl',
      'alpha/strategic.ttl',
      'alpha/vision.ttl',
    ]);
  });

  it('are not those that stand beside it, under the plan that it serves', () => {
    expect(
      namedWith([...link(STRATEGIC, SERVES, INITIATIVE), ...link(BESIDE, SERVES, VISION)]),
    ).toStrictEqual(['alpha/strategic.ttl', 'alpha/vision.ttl']);
  });

  it('are each named with the files that they are linked with, and with no other', () => {
    const files = FILES.filter(([path]) => path !== 'strategic.ttl');
    const strategic = {
      repository: 'alpha',
      path: 'strategic.ttl',
      error: { name: 'bad-turtle', message: 'It is not Turtle.' },
      text: `:${STRATEGIC} a p:StrategicPlan ; p:serves :${INITIATIVE} . a b`,
      idBefore: STRATEGIC,
    };
    const stated = [...link(DELIVERY, SERVES, STRATEGIC), ...link(BESIDE, SERVES, INITIATIVE)];

    expect(
      linkedIn(stated, files, [strategic]).map(({ place, unread }) => [
        place,
        unread.map((file) => file.place),
      ]),
    ).toStrictEqual([
      ['alpha/beside.ttl', ['alpha/initiative.ttl']],
      ['alpha/delivery.ttl', ['alpha/strategic.ttl']],
      ['alpha/vision.ttl', ['alpha/initiative.ttl']],
    ]);
  });

  it('are each named once where plans serve each other in a ring', () => {
    expect(
      namedWith([
        ...link(STRATEGIC, SERVES, INITIATIVE),
        ...link(DELIVERY, SERVES, STRATEGIC),
        says(STRATEGIC, 'serves', DELIVERY),
      ]),
    ).toStrictEqual(['alpha/delivery.ttl', 'alpha/strategic.ttl', 'alpha/vision.ttl']);
  });
});

/** The ids to which a link may lead in a run without the initiative, which had a criterion on main, where this text of its file can be had. */
function idsWhere(text?: string): RunSet['idsElsewhere'] {
  const before = { repository: 'alpha', path: 'initiative.ttl' };
  const unread = {
    ...before,
    error: { name: 'bad-turtle', message: 'It is not Turtle.' },
    ...(text !== undefined && { text }),
    idBefore: INITIATIVE,
  };
  const onMain = {
    quads: [],
    origins: new Map([INITIATIVE, CRITERION].map((id) => [`${PLAN_BASE}${id}`, before] as const)),
    pages: new Map(),
    typed: [],
    leftOut: [],
  };
  const run = { repositories: ['alpha'], plans: [], records: [], lists: NO_LISTS };
  return withoutUnread({ ...run, main: [onMain], unread: [unread] }).idsElsewhere;
}

describe('the ids to which a link may lead although no plan that is read gives them', () => {
  it('are all that main held in a file, where no text of it can be had', () => {
    expect(idsWhere()).toStrictEqual(new Set([INITIATIVE, CRITERION]));
  });

  it('are those of its text and its own, where the text has lost that one, and not a part that is gone from it', () => {
    expect(idsWhere(`p:serves :${VISION} . a b`)).toStrictEqual(new Set([VISION, INITIATIVE]));
  });
});
