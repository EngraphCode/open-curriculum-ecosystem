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
const waitsFor = (plan: string, other: string, elsewhere = 'false'): Row =>
  blocked(plan, {
    reason: 'ordering',
    other: at(other),
    otherTitle: `The ${other}`,
    result: 'its list',
    elsewhere,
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
      '- The a (alpha/a.md): nothing above it is agreed',
      '- The c (alpha/c.md): has no estimate',
    ]);
  });

  it('says none where there is nothing', () => {
    expect(print({})).toStrictEqual({
      ready: ['Ready (0)', 'none'],
      notReady: ['Not ready (0)', 'none'],
      nobodyActing: ['Stated with nobody acting (0)', 'none'],
      waiting: ['Waiting on work elsewhere (0)', 'none'],
      map: ['What serves what (0)', 'none'],
    });
  });

  it('gives a work plan a line for each thing that blocks it, by its sort, then the other plan, then the result', () => {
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
        blocked('a', { reason: 'ordering', ...other }),
        blocked('a', { reason: 'not-agreed' }),
        blocked('a', { reason: 'no-who-gains' }),
        blocked('a', { reason: 'no-estimate' }),
        blocked('a', { reason: 'no-criteria' }),
      ],
    });

    expect(ready).toStrictEqual(['Ready (0)', 'none']);
    expect(notReady).toStrictEqual([
      'Not ready (11)',
      '- The a (alpha/a.md): has no criteria with their proofs',
      '- The a (alpha/a.md): has no estimate',
      '- The a (alpha/a.md): has no Who gains',
      '- The a (alpha/a.md): nothing above it is agreed',
      '- The a (alpha/a.md): waits for Zinc (alpha/b.md)',
      '- The a (alpha/a.md): waits for The c (alpha/c.md): its list',
      '- The a (alpha/a.md): waits for gone, which is no plan here',
      '- The a (alpha/a.md): waits for pull request b#A: merged',
      '- The a (alpha/a.md): waits for pull request https://example.org/pull/1: x',
      '- The a (alpha/a.md): conflicts with Zinc (alpha/b.md), which is taken: one file',
      '- The a (alpha/a.md): conflicts with Zinc (alpha/b.md), which is taken: one list',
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
      '- The a (alpha/a.md): waits for b#c1, which is no plan here',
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
      '- The a (alpha/a.md): conflicts with The b (alpha/b.md), which is taken: one file',
    ]);
  });

  it('passes over a blocked work plan that is no candidate', () => {
    const { notReady, waiting } = print({
      candidates: [candidate('a')],
      blocked: [waitsFor('b', 'c', 'true')],
    });

    expect(notReady).toStrictEqual(['Not ready (0)', 'none']);
    expect(waiting).toStrictEqual(['Waiting on work elsewhere (0)', 'none']);
  });

  it('prints again, by itself, what waits on work elsewhere', () => {
    const { waiting } = print({
      candidates: [candidate('a'), candidate('b')],
      blocked: [waitsFor('b', 'c', 'true'), waitsFor('a', 'b')],
    });

    expect(waiting).toStrictEqual([
      'Waiting on work elsewhere (1)',
      '- The b (alpha/b.md): waits for The c (alpha/c.md): its list',
    ]);
  });

  it('lets no title or result make a line of its own', () => {
    const title = 'one\nReady (9)';
    const { ready, notReady, map } = print({
      candidates: [rowOf({ plan: at('a'), title }), candidate('b')],
      blocked: [
        blocked('b', { reason: 'ordering', other: at('a'), otherTitle: title, result: 'x\ny' }),
      ],
      serves: [servesRow('a', 'Initiative', { title })],
    });

    expect(ready[1]).toBe(String.raw`- one\nReady (9) (alpha/a.md)`);
    expect(notReady[1]).toBe(
      String.raw`- The b (alpha/b.md): waits for one\nReady (9) (alpha/a.md): x\ny`,
    );
    expect(map[1]).toBe(String.raw`- one\nReady (9) (alpha/a.md)`);
  });
});

describe('what is stated with nobody acting', () => {
  const live = (open: string, taken: string): Row =>
    rowOf({ plan: at('d'), title: 'The d', open, taken });
  const inPlan = (plan: string): Row => servesRow(plan, 'WorkPlan', { parent: at('d') });
  const inSlot = (plan: string): Row => servesRow(plan, 'WorkPlan', { slot: at('d') });
  const READY_NOT_TAKEN = '- The d (alpha/d.md): has ready work and nothing taken';
  const NOTHING_MOVING =
    '- The d (alpha/d.md): has open work, with nothing ready and nothing taken';

  it('gives what the query finds, by place', () => {
    const acting = [
      rowOf({ plan: at('b'), title: 'The b', reason: 'no-live-plan' }),
      rowOf({
        plan: at('a'),
        title: 'The a',
        reason: 'stale',
        detail: 'Ash (Implementer) since 2026-12-23T12:28:40Z',
      }),
    ];

    expect(print({ acting }).nobodyActing).toStrictEqual([
      'Stated with nobody acting (2)',
      '- The a (alpha/a.md): taken by Ash (Implementer) since 2026-12-23T12:28:40Z, and not closed',
      '- The b (alpha/b.md): is active and has no live delivery plan',
    ]);
  });

  it.each<[string, Partial<AnswerRows>, string]>([
    [
      'ready work and nothing taken',
      { candidates: [candidate('a')], livePlans: [live('1', '0')], serves: [inPlan('a')] },
      READY_NOT_TAKEN,
    ],
    [
      'a ready repair in its slot, and nothing taken',
      { candidates: [candidate('a')], livePlans: [live('1', '0')], serves: [inSlot('a')] },
      READY_NOT_TAKEN,
    ],
    [
      'ready work, where other work waits elsewhere',
      {
        candidates: [candidate('a'), candidate('b')],
        blocked: [waitsFor('b', 'h', 'true')],
        livePlans: [live('2', '0')],
        serves: [inPlan('a'), inPlan('b')],
      },
      READY_NOT_TAKEN,
    ],
    [
      'open work that is blocked at home',
      {
        candidates: [candidate('a')],
        blocked: [blocked('a', { reason: 'no-estimate' })],
        livePlans: [live('1', '0')],
        serves: [inPlan('a')],
      },
      NOTHING_MOVING,
    ],
    [
      'open work of which one part waits elsewhere and another does not',
      {
        candidates: [candidate('a'), candidate('b')],
        blocked: [blocked('a', { reason: 'no-estimate' }), waitsFor('b', 'h', 'true')],
        livePlans: [live('2', '0')],
        serves: [inPlan('a'), inSlot('b')],
      },
      NOTHING_MOVING,
    ],
    [
      'open work that waits for a work plan that is no candidate, whatever blocks that one',
      {
        candidates: [candidate('a')],
        blocked: [waitsFor('a', 'b'), waitsFor('b', 'h', 'true')],
        livePlans: [live('1', '0')],
        serves: [inPlan('a')],
      },
      NOTHING_MOVING,
    ],
    [
      'open work that waits in a ring',
      {
        candidates: [candidate('a'), candidate('b')],
        blocked: [waitsFor('a', 'b'), waitsFor('b', 'a')],
        livePlans: [live('2', '0')],
        serves: [inPlan('a'), inPlan('b')],
      },
      NOTHING_MOVING,
    ],
  ])('names a live delivery plan with %s', (_, rows, line) => {
    expect(print(rows).nobodyActing).toStrictEqual(['Stated with nobody acting (1)', line]);
  });

  it.each<[string, Partial<AnswerRows>]>([
    [
      'something taken',
      { candidates: [candidate('a')], livePlans: [live('1', '1')], serves: [inPlan('a')] },
    ],
    [
      'nothing open, where the ready work is of another plan',
      {
        candidates: [candidate('a')],
        livePlans: [live('0', '0')],
        serves: [servesRow('a', 'WorkPlan', { parent: at('e') })],
      },
    ],
    [
      'open work that all waits elsewhere, some of it through another',
      {
        candidates: [candidate('a'), candidate('b'), candidate('c')],
        blocked: [waitsFor('a', 'b'), waitsFor('b', 'c'), waitsFor('c', 'h', 'true')],
        livePlans: [live('3', '0')],
        serves: [inPlan('a'), inPlan('b'), inSlot('c')],
      },
    ],
  ])('leaves out a live delivery plan with %s', (_, rows) => {
    expect(print(rows).nobodyActing).toStrictEqual(['Stated with nobody acting (0)', 'none']);
  });
});

describe('the map', () => {
  it('nests what serves what, by number and then by place, with what restores last', () => {
    const { map } = print({
      serves: [
        servesRow('a', 'Vision'),
        servesRow('c', 'Initiative', { order: '10' }),
        servesRow('b', 'Initiative', { order: '9' }),
        servesRow('e', 'StrategicPlan', { parent: at('b'), order: '1' }),
        servesRow('d', 'WorkPlan', { slot: at('f'), order: '3' }),
        servesRow('h', 'JobCard', { parent: at('d') }),
        servesRow('g', 'JobCard', { parent: at('d') }),
        servesRow('f', 'DeliveryPlan'),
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

  it('comes to an end where plans serve each other, and counts a plan with two parents once', () => {
    const { map } = print({
      serves: [
        servesRow('a', 'Initiative'),
        servesRow('b', 'StrategicPlan', { parent: at('a') }),
        servesRow('b', 'StrategicPlan', { parent: at('c') }),
        servesRow('c', 'DeliveryPlan', { parent: at('b') }),
        servesRow('c', 'DeliveryPlan', { parent: at('a') }),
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
    ['nobody named', { acting: [rowOf({ plan: at('a'), reason: 'stale' })] }, '?detail'],
    ['no class', { serves: [rowOf({ plan: at('a') })] }, '?type'],
  ])('is an error, and no answer: %s', (_, rows, said) => {
    const answers = answersOf(rowsOf(rows), origins);

    expect(answers).toMatchObject({ ok: false, error: { name: 'bad-answer' } });
    expect(!answers.ok && answers.error.message).toContain(said);
  });
});
