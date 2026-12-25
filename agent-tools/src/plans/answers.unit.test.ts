/** Proves what is answered, in the words that are printed, from invented rows of the answer queries. */

import type { Row } from '@oaknational/graph-validate';
import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { answersOf, type AnswerRows } from './answers.js';
import { printAnswers, type AnswerSections } from './print-answers.js';
import { at, originsOf, rowOf, rowsOf, servesRow } from './test-helpers/answer-rows.js';

const origins = originsOf('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h');

const print = (rows: Partial<AnswerRows>): AnswerSections =>
  printAnswers(unwrapOrThrow(answersOf(rowsOf(rows), origins)));

const candidate = (plan: string): Row => rowOf({ plan: at(plan), title: `The ${plan}` });
const blocked = (plan: string, columns: Readonly<Record<string, string>>): Row =>
  rowOf({ plan: at(plan), ...columns });
const waitsFor = (plan: string, other: string): Row =>
  blocked(plan, {
    reason: 'ordering',
    other: at(other),
    otherTitle: `The ${other}`,
    result: 'its list',
  });

describe('what is ready and what is not', () => {
  it('gives what nothing blocks in the order of the query, and the rest by place', () => {
    const { ready, notReady } = print({
      candidates: [candidate('d'), candidate('c'), candidate('b'), candidate('a')],
      blocked: [blocked('c', { reason: 'no-estimate' }), blocked('a', { reason: 'not-agreed' })],
    });

    expect(ready).toStrictEqual(['Ready (2)', '- The d (alpha/d.md)', '- The b (alpha/b.md)']);
    expect(notReady).toStrictEqual([
      'Not ready (2)',
      '- The a (alpha/a.md)',
      '  - no agreed plan above it lets it start',
      '- The c (alpha/c.md)',
      '  - has no estimate',
    ]);
  });

  it('says none where there is nothing', () => {
    expect(print({})).toStrictEqual({
      inProgress: ['In progress (0 live delivery plans)', 'none'],
      takenLongAgo: ['Taken long ago: ask (0)', 'none'],
      ready: ['Ready (0)', 'none'],
      notReady: ['Not ready (0)', 'none'],
      nobodyActing: ['Stated with nobody acting (0)', 'none'],
      map: ['What serves what (0)', 'none'],
    });
  });

  it('counts a work plan once, with each thing that blocks it under it, by its sort, then the other plan, then the result', () => {
    const other = { other: at('b'), otherTitle: 'Zinc' };
    const { ready, notReady } = print({
      candidates: [candidate('a')],
      blocked: [
        blocked('a', { reason: 'conflict', ...other, result: 'one list' }),
        blocked('a', { reason: 'conflict', ...other, result: 'one file' }),
        blocked('a', { reason: 'pull-request', other: 'https://example.org/pull/1', result: 'x' }),
        blocked('a', { reason: 'pull-request', other: at('b#A'), result: 'merged' }),
        blocked('a', { reason: 'ordering', other: at('gone'), result: 'x' }),
        waitsFor('a', 'c'),
        blocked('a', { reason: 'stopped', other: at('d'), otherTitle: 'The d', result: 'x' }),
        blocked('a', { reason: 'ordering', ...other }),
        blocked('a', { reason: 'not-agreed' }),
        blocked('a', { reason: 'no-who-gains' }),
        blocked('a', { reason: 'no-estimate' }),
        blocked('a', { reason: 'no-criteria' }),
      ],
    });

    expect(ready).toStrictEqual(['Ready (0)', 'none']);
    expect(notReady).toStrictEqual([
      'Not ready (1)',
      '- The a (alpha/a.md)',
      '  - has no criteria with their proofs',
      '  - has no estimate',
      '  - has no Who gains',
      '  - no agreed plan above it lets it start',
      '  - waits for Zinc (alpha/b.md)',
      '  - waits for The c (alpha/c.md): its list',
      '  - waits for The d (alpha/d.md), which was stopped: x',
      '  - waits for gone, which is no plan here',
      '  - waits for pull request b#A: merged',
      '  - waits for pull request https://example.org/pull/1: x',
      '  - conflicts with Zinc (alpha/b.md), which is taken: one file',
      '  - conflicts with Zinc (alpha/b.md), which is taken: one list',
    ]);
  });

  it('does not take a part of a plan for a plan', () => {
    const answers = answersOf(
      rowsOf({
        candidates: [candidate('a')],
        blocked: [blocked('a', { reason: 'ordering', other: at('b#c1') })],
      }),
      originsOf('a', 'b', 'b#c1'),
    );

    expect(printAnswers(unwrapOrThrow(answers)).notReady).toContain(
      '  - waits for b#c1, which is no plan here',
    );
  });

  it('prints once a conflict that both plans state in the same words', () => {
    const conflict = blocked('a', {
      reason: 'conflict',
      other: at('b'),
      otherTitle: 'The b',
      result: 'one file',
    });

    const { notReady } = print({ candidates: [candidate('a')], blocked: [conflict, conflict] });

    expect(notReady).toStrictEqual([
      'Not ready (1)',
      '- The a (alpha/a.md)',
      '  - conflicts with The b (alpha/b.md), which is taken: one file',
    ]);
  });

  it('passes over a blocked work plan that is no candidate', () => {
    const { notReady } = print({
      candidates: [candidate('a')],
      blocked: [waitsFor('b', 'c')],
    });

    expect(notReady).toStrictEqual(['Not ready (0)', 'none']);
  });

  it('lets no title or result make a line of its own', () => {
    const title = 'one\nReady (9)';
    const { ready, notReady, map } = print({
      candidates: [rowOf({ plan: at('a'), title }), candidate('b')],
      blocked: [
        blocked('b', { reason: 'ordering', other: at('a'), otherTitle: title, result: 'x\ny' }),
      ],
      serves: [servesRow('a', { top: 'initiative', title })],
    });

    expect(ready[1]).toBe(String.raw`- one\nReady (9) (alpha/a.md)`);
    expect(notReady[2]).toBe(String.raw`  - waits for one\nReady (9) (alpha/a.md): x\ny`);
    expect(map[1]).toBe(String.raw`- one\nReady (9) (alpha/a.md)`);
  });
});

/** A live delivery plan, with the counts of its work: not taken, taken and closed. */
const live = (plan: string, open: string, taken = '0', closed = '0'): Row =>
  rowOf({ plan: at(plan), title: `The ${plan}`, open, taken, closed });
/** A work plan that is taken, in a live delivery plan or in none, and not long ago. */
const held = (plan: string, detail: string, under?: string, longAgo = 'false'): Row =>
  rowOf({
    plan: at(plan),
    title: `The ${plan}`,
    detail,
    longAgo,
    ...(under !== undefined && { under: at(under) }),
  });

describe('what is in progress', () => {
  it('gives the live delivery plans and what is taken in each, by place, and the rest last', () => {
    const { inProgress } = print({
      livePlans: [live('d', '0', '2', '4'), live('c', '3')],
      taken: [
        held('h', 'Oak'),
        held('g', 'Elm'),
        held('f', 'Ash (Implementer) since 2026-12-23T12:28:40Z', 'd'),
        held('e', 'Yew', 'd'),
      ],
    });

    expect(inProgress).toStrictEqual([
      'In progress (2 live delivery plans)',
      '- The c (alpha/c.md): 3 not taken, 0 taken, 0 closed',
      '- The d (alpha/d.md): 0 not taken, 2 taken, 4 closed',
      '  - The e (alpha/e.md): taken by Yew',
      '  - The f (alpha/f.md): taken by Ash (Implementer) since 2026-12-23T12:28:40Z',
      '- Under no live delivery plan',
      '  - The g (alpha/g.md): taken by Elm',
      '  - The h (alpha/h.md): taken by Oak',
    ]);
  });

  it('counts one live delivery plan as one', () => {
    expect(print({ livePlans: [live('d', '0')] }).inProgress).toStrictEqual([
      'In progress (1 live delivery plan)',
      '- The d (alpha/d.md): 0 not taken, 0 taken, 0 closed',
    ]);
  });
});

describe('what was taken long ago', () => {
  it('is by place, says by whom and since when, and is still in progress', () => {
    const { inProgress, takenLongAgo, nobodyActing } = print({
      livePlans: [live('d', '0', '2')],
      taken: [
        held('g', 'Elm', undefined, 'true'),
        held('f', 'Yew', 'd'),
        held('e', 'Ash (Implementer) since 2026-12-23T12:28:40Z', 'd', 'true'),
      ],
    });

    expect(takenLongAgo).toStrictEqual([
      'Taken long ago: ask (2)',
      '- The e (alpha/e.md): taken by Ash (Implementer) since 2026-12-23T12:28:40Z, and not closed',
      '- The g (alpha/g.md): taken by Elm, and not closed',
    ]);
    expect(inProgress).toContain(
      '  - The e (alpha/e.md): taken by Ash (Implementer) since 2026-12-23T12:28:40Z',
    );
    expect(nobodyActing).toStrictEqual(['Stated with nobody acting (0)', 'none']);
  });

  it('names a work plan once, where two live delivery plans count it', () => {
    const { takenLongAgo } = print({
      livePlans: [live('d', '0', '1'), live('e', '0', '1')],
      taken: [held('f', 'Yew', 'd', 'true'), held('f', 'Yew', 'e', 'true')],
    });

    expect(takenLongAgo).toStrictEqual([
      'Taken long ago: ask (1)',
      '- The f (alpha/f.md): taken by Yew, and not closed',
    ]);
  });
});

describe('what is stated with nobody acting', () => {
  const inD = (plan: string): Row => servesRow(plan, { parent: at('d') });
  const inE = (plan: string): Row => servesRow(plan, { parent: at('e') });
  const pull = { reason: 'pull-request', other: 'https://example.org/pull/1' };
  const READY_NOT_TAKEN = '- The d (alpha/d.md): has ready work and nothing taken';
  const NOTHING_MOVING =
    '- The d (alpha/d.md): has open work, with nothing ready and nothing taken';
  /** Another live delivery plan, `e`, in which `h` is taken. */
  const other = { livePlans: [live('e', '0', '1')], taken: [held('h', 'Oak', 'e')] };

  it('gives the strategic plans of the query among the delivery plans, by place', () => {
    const acting = [candidate('g'), candidate('b')];

    expect(print({ acting, livePlans: [live('d', '1')] }).nobodyActing).toStrictEqual([
      'Stated with nobody acting (3)',
      '- The b (alpha/b.md): is active and has no live delivery plan',
      NOTHING_MOVING,
      '- The g (alpha/g.md): is active and has no live delivery plan',
    ]);
  });

  it.each<[string, Partial<AnswerRows>, string]>([
    [
      'ready work and nothing taken',
      { candidates: [candidate('a')], livePlans: [live('d', '1')], serves: [inD('a')] },
      READY_NOT_TAKEN,
    ],
    [
      'ready work, where other work waits with good reason',
      {
        candidates: [candidate('a'), candidate('b')],
        blocked: [blocked('b', pull)],
        livePlans: [live('d', '2')],
        serves: [inD('a'), inD('b')],
      },
      READY_NOT_TAKEN,
    ],
    [
      'work that is all closed',
      { livePlans: [live('d', '0', '0', '2')] },
      '- The d (alpha/d.md): its work is all closed, and it is still live: close it, or write the work that is missing',
    ],
  ])('names a live delivery plan with %s', (_, rows, line) => {
    expect(print(rows).nobodyActing).toStrictEqual(['Stated with nobody acting (1)', line]);
  });

  it.each<[string, readonly Row[]]>([
    ['lacks something', [blocked('a', { reason: 'no-estimate' })]],
    [
      'lacks something, and waits for a pull request',
      [blocked('a', { reason: 'no-estimate' }), blocked('a', pull)],
    ],
    ['waits for work that was stopped', [blocked('a', { reason: 'stopped', other: at('h') })]],
    [
      'waits for a pull request, and for work that was stopped',
      [blocked('a', pull), blocked('a', { reason: 'stopped', other: at('h') })],
    ],
    ['waits for a work plan that is in no live delivery plan', [waitsFor('a', 'g')]],
    ['waits for its own delivery plan', [waitsFor('a', 'd')]],
    [
      'waits for a blocked work plan, in a delivery plan that can move',
      [waitsFor('a', 'c'), blocked('c', { reason: 'no-estimate' })],
    ],
  ])('names a live delivery plan of which one work plan waits well, and another %s', (_, rows) => {
    const { nobodyActing } = print({
      candidates: [candidate('a'), candidate('b'), candidate('c')],
      blocked: [...rows, blocked('b', pull)],
      livePlans: [live('d', '2'), live('e', '1', '1')],
      taken: other.taken,
      serves: [inD('a'), inD('b'), inE('h'), inE('c')],
    });

    expect(nobodyActing).toStrictEqual(['Stated with nobody acting (1)', NOTHING_MOVING]);
  });

  it.each<[string, readonly Row[]]>([
    ['for a pull request', [blocked('a', pull)]],
    ['for work that is taken elsewhere', [waitsFor('a', 'h')]],
    ['for a live delivery plan elsewhere that can move', [waitsFor('a', 'e')]],
    ['for the end of a conflict', [blocked('a', { reason: 'conflict', other: at('h') })]],
    ['for work beside it that waits well too', [waitsFor('a', 'b')]],
  ])('leaves out a live delivery plan whose open work all waits, some of it %s', (_, rows) => {
    const { nobodyActing } = print({
      candidates: [candidate('a'), candidate('b')],
      blocked: [...rows, waitsFor('b', 'h')],
      livePlans: [live('d', '2'), ...other.livePlans],
      taken: other.taken,
      serves: [inD('a'), inD('b'), inE('h')],
    });

    expect(nobodyActing).toStrictEqual(['Stated with nobody acting (0)', 'none']);
  });

  it.each<[string, Partial<AnswerRows>]>([
    [
      'something taken',
      { candidates: [candidate('a')], livePlans: [live('d', '1', '1')], serves: [inD('a')] },
    ],
    [
      'no work plan at all, where the ready work is of another plan',
      { candidates: [candidate('a')], livePlans: [live('d', '0')], serves: [inE('a')] },
    ],
  ])('leaves out a live delivery plan with %s', (_, rows) => {
    expect(print(rows).nobodyActing).toStrictEqual(['Stated with nobody acting (0)', 'none']);
  });

  it.each<[string, Partial<AnswerRows>]>([
    ['is ready', { candidates: [candidate('a'), candidate('g')], blocked: [waitsFor('a', 'g')] }],
    [
      'is taken',
      {
        candidates: [candidate('a')],
        blocked: [waitsFor('a', 'g')],
        taken: [held('g', 'Oak')],
      },
    ],
    [
      'itself waits for a pull request',
      {
        candidates: [candidate('a'), candidate('g')],
        blocked: [waitsFor('a', 'g'), blocked('g', pull)],
      },
    ],
  ])('leaves out a live delivery plan that waits for a repair, in no plan, that %s', (_, rows) => {
    const { nobodyActing } = print({
      ...rows,
      livePlans: [live('d', '1')],
      serves: [inD('a'), servesRow('g', { top: 'restores' })],
    });

    expect(nobodyActing).toStrictEqual(['Stated with nobody acting (0)', 'none']);
  });

  it('names a live delivery plan that waits for a repair that lacks something', () => {
    const { nobodyActing } = print({
      candidates: [candidate('a'), candidate('g')],
      blocked: [waitsFor('a', 'g'), blocked('g', { reason: 'no-estimate' })],
      livePlans: [live('d', '1')],
      serves: [inD('a'), servesRow('g', { top: 'restores' })],
    });

    expect(nobodyActing).toStrictEqual(['Stated with nobody acting (1)', NOTHING_MOVING]);
  });

  describe('where two live delivery plans wait for each other', () => {
    const ring = {
      candidates: [candidate('a'), candidate('b')],
      blocked: [waitsFor('a', 'e'), waitsFor('b', 'd')],
      livePlans: [live('d', '1'), live('e', '1')],
      serves: [inD('a'), inE('b')],
    };

    it('names both, where nothing outside loosens the ring', () => {
      expect(print(ring).nobodyActing).toStrictEqual([
        'Stated with nobody acting (2)',
        NOTHING_MOVING,
        '- The e (alpha/e.md): has open work, with nothing ready and nothing taken',
      ]);
    });

    it('names neither, where one of them also waits for a pull request', () => {
      const loosened = {
        candidates: [...ring.candidates, candidate('c')],
        blocked: [...ring.blocked, blocked('c', pull)],
        livePlans: [live('d', '1'), live('e', '2')],
        serves: [...ring.serves, inE('c')],
      };

      expect(print(loosened).nobodyActing).toStrictEqual(['Stated with nobody acting (0)', 'none']);
    });
  });
});

describe('the map', () => {
  it('nests what serves what, by number and then by place, with what restores last', () => {
    const { map } = print({
      serves: [
        servesRow('c', { top: 'initiative', order: '10' }),
        servesRow('b', { top: 'initiative', order: '9' }),
        servesRow('e', { parent: at('b'), order: '1' }),
        servesRow('d', { top: 'restores', order: '3' }),
        servesRow('h', { parent: at('d') }),
        servesRow('g', { parent: at('d') }),
        servesRow('f', { top: 'restores' }),
      ],
    });

    expect(map).toStrictEqual([
      'What serves what (7)',
      '- The b (alpha/b.md)',
      '  - The e (alpha/e.md)',
      '- The c (alpha/c.md)',
      '- Restores',
      '  - The f (alpha/f.md)',
      '  - The d (alpha/d.md)',
      '    - The g (alpha/g.md)',
      '    - The h (alpha/h.md)',
    ]);
  });

  it('leaves out a plan that neither serves nor restores, which the errors name', () => {
    const { map } = print({ serves: [servesRow('a'), servesRow('b', { top: 'initiative' })] });

    expect(map).toStrictEqual(['What serves what (1)', '- The b (alpha/b.md)']);
  });

  it('comes to an end where plans serve each other, and counts a plan with two parents once', () => {
    const { map } = print({
      serves: [
        servesRow('a', { top: 'initiative' }),
        servesRow('b', { parent: at('a') }),
        servesRow('b', { parent: at('c') }),
        servesRow('c', { parent: at('b') }),
        servesRow('c', { parent: at('a') }),
      ],
    });

    expect(map).toStrictEqual([
      'What serves what (3)',
      '- The a (alpha/a.md)',
      '  - The b (alpha/b.md)',
      '    - The c (alpha/c.md)',
      '  - The c (alpha/c.md)',
      '    - The b (alpha/b.md)',
    ]);
  });
});

describe('a row that a query has filled wrongly', () => {
  it.each<[string, Partial<AnswerRows>, string]>([
    ['a candidate with no plan', { candidates: [rowOf({ title: 'x' })] }, 'candidates.rq'],
    ['a reason it does not know', { blocked: [blocked('a', { reason: 'odd' })] }, '"odd"'],
    ['a wait for nothing', { blocked: [blocked('a', { reason: 'ordering' })] }, '?other'],
    ['no count', { livePlans: [rowOf({ plan: at('d'), open: '1' })] }, 'live-plans.rq'],
    ['nobody who holds it', { taken: [rowOf({ plan: at('a') })] }, 'taken.rq'],
    ['no word on long ago', { taken: [rowOf({ plan: at('a'), detail: 'Ash' })] }, '?longAgo'],
    ['no plan that nobody acts on', { acting: [rowOf({ title: 'x' })] }, 'acting.rq'],
    ['an odd place in the map', { serves: [servesRow('a', { top: 'odd' })] }, '?top'],
  ])('is an error, and no answer: %s', (_, rows, said) => {
    const answers = answersOf(rowsOf(rows), origins);

    expect(answers).toMatchObject({ ok: false, error: { name: 'bad-answer' } });
    expect(!answers.ok && answers.error.message).toContain(said);
  });
});
