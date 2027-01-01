/** Proves what is answered, in the words that are printed, from invented rows of the answer queries. */

import type { Row } from '@oaknational/graph-validate';
import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { answersOf, type AnswerRows } from './answers.js';
import { printAnswers, type AnswerSections } from './print-answers.js';
import { at, originsOf, planRow, rowOf, rowsOf } from './test-helpers/answer-rows.js';

const origins = originsOf('a', 'b', 'c', 'd', 'e', 't');

const print = (rows: Partial<AnswerRows>): AnswerSections =>
  printAnswers(unwrapOrThrow(answersOf(rowsOf(rows), origins)), []);

const beside = (reason: string, plan: string, other: string): Row =>
  planRow(plan, { reason, other: at(other), otherTitle: `The ${other}` });
const request = (repository: string, standing: string, isNamed: boolean): Row =>
  rowOf({ repository, standing, isNamed: String(isNamed) });
const live = (plan: string, open: string, done = '0', stopped = '0'): Row =>
  planRow(plan, { open, done, stopped });

describe('what waits for another, and what conflicts with one', () => {
  it('gives each plan once, with all that it waits for, in the order of the query', () => {
    const { blocked } = print({
      blocked: [beside('waits', 'c', 'a'), beside('waits', 'b', 'd'), beside('waits', 'c', 'e')],
    });

    expect(blocked).toStrictEqual([
      'Waits for another, or conflicts with it (2)',
      '- The c (alpha/c.md)',
      '  - waits for The a (alpha/a.md)',
      '  - waits for The e (alpha/e.md)',
      '- The b (alpha/b.md)',
      '  - waits for The d (alpha/d.md)',
    ]);
  });

  it('gives both of two that conflict, and puts neither first', () => {
    const { blocked } = print({
      blocked: [beside('conflicts', 'a', 'b'), beside('conflicts', 'b', 'a')],
    });

    expect(blocked).toStrictEqual([
      'Waits for another, or conflicts with it (2)',
      '- The a (alpha/a.md)',
      '  - cannot run beside The b (alpha/b.md)',
      '- The b (alpha/b.md)',
      '  - cannot run beside The a (alpha/a.md)',
    ]);
  });

  it('says none where there is nothing', () => {
    expect(print({})).toStrictEqual({
      requests: [],
      requestsNotLookedUp: [],
      inProgress: ['In progress (0)', 'none'],
      blocked: ['Waits for another, or conflicts with it (0)', 'none'],
      nobodyActing: ['Stated with nobody acting (0)', 'none'],
      yielded: ['Yielded (0)', 'none'],
      unwrittenProofs: ['Proofs that nobody writes yet (0)', 'none'],
      withoutAgreement: ['Goes ahead without an agreement of its own (0)', 'none'],
      map: ['What serves what (0)', 'none'],
    });
  });

  it('says of each register how many of its open requests are named by no plan that was read', () => {
    const { requests } = print({
      requests: [
        request('beta', 'open', false),
        request('alpha', 'open', false),
        request('alpha', 'open', true),
        request('alpha', 'settled', false),
        request('alpha', 'holds for all work', false),
      ],
    });

    expect(requests).toStrictEqual([
      'Requests (5)',
      '- alpha: of the 2 open, 1 is named by no plan that was read, or only by plans that were stopped or retired. Of the others, 1 holds for all work and 1 is settled',
      '- beta: of the 1 open, 1 is named by no plan that was read, or only by plans that were stopped or retired. Of the others, 0 hold for all work and 0 are settled',
    ]);
  });

  it('lets no title make a line of its own', () => {
    const { yielded } = print({
      yielded: [rowOf({ plan: at('a'), title: 'one\nYielded (9)' })],
    });

    expect(yielded[1]).toMatch(/^- one\\nYielded \(9\) \(alpha\/a\.md\): /u);
  });
});

describe('what is in progress, and what nobody acts on', () => {
  it('counts the work of each live delivery plan, and names those whose work has all ended', () => {
    const { inProgress, nobodyActing } = print({
      livePlans: [live('b', '1'), live('c', '2', '1'), live('d', '0', '3', '1')],
      idle: [planRow('e')],
    });

    expect(inProgress).toStrictEqual([
      'In progress (3)',
      '- The b (alpha/b.md): 1 open, 0 done, 0 stopped',
      '- The c (alpha/c.md): 2 open, 1 done, 0 stopped',
      '- The d (alpha/d.md): 0 open, 3 done, 1 stopped',
    ]);
    expect(nobodyActing).toStrictEqual([
      'Stated with nobody acting (2)',
      '- The d (alpha/d.md): its work has all ended, and it is still live',
      '- The e (alpha/e.md): is active and has no live delivery plan',
    ]);
  });
});

describe('the proofs that nobody writes yet', () => {
  it('names the criterion whose proof names no file', () => {
    const { unwrittenProofs } = print({
      unwrittenProofs: [
        planRow('b', { kind: 'test', criterion: 'It is lent.' }),
        planRow('a', { kind: 'lint', criterion: 'It is found.' }),
      ],
    });

    expect(unwrittenProofs).toStrictEqual([
      'Proofs that nobody writes yet (2)',
      '- The a (alpha/a.md): the `lint` of "It is found." names no file in `runs` yet',
      '- The b (alpha/b.md): the `test` of "It is lent." names no file in `runs` yet',
    ]);
  });
});

describe('what goes ahead without an agreement of its own', () => {
  it('names the kind, the state, what is restored and whether that covers it, in the order of the rows', () => {
    const restores = { thing: at('t'), thingTitle: 'The t' };
    const { withoutAgreement } = print({
      withoutAgreement: [
        planRow('b', { kind: 'bug fix', state: 'done', covered: 'false', ...restores }),
        planRow('a', { kind: 'critical advisory', state: 'open', covered: 'false', ...restores }),
        planRow('c', { kind: 'maintenance', state: 'open', covered: 'true', ...restores }),
      ],
    });

    expect(withoutAgreement).toStrictEqual([
      'Goes ahead without an agreement of its own (3)',
      '- The b (alpha/b.md): bug fix, done. It restores The t (alpha/t.md)',
      '- The a (alpha/a.md): critical advisory, open. It restores The t (alpha/t.md)',
      '- The c (alpha/c.md): maintenance, open. It restores The t (alpha/t.md), under the agreement to that',
    ]);
  });
});

describe('the map', () => {
  it('nests each plan under what it stands under, with its state', () => {
    const { map } = print({
      map: [
        planRow('a'),
        planRow('b', { parent: at('a'), state: 'active' }),
        planRow('c', { parent: at('b'), state: 'live' }),
        planRow('d', { parent: at('a'), state: 'inactive' }),
      ],
    });

    expect(map).toStrictEqual([
      'What serves what (4)',
      '- The a (alpha/a.md)',
      '  - The b (alpha/b.md): active',
      '    - The c (alpha/c.md): live',
      '  - The d (alpha/d.md): inactive',
    ]);
  });
});

describe('a row that a query has filled wrongly', () => {
  it.each<[string, Partial<AnswerRows>, string]>([
    ['a row with no plan', { idle: [rowOf({ title: 'x' })] }, 'idle.rq'],
    ['a plan that is not of this run', { idle: [planRow('z')] }, 'idle.rq'],
    ['a yielded plan with no title', { yielded: [rowOf({ plan: at('a') })] }, 'yielded.rq'],
    ['a reason it does not know', { blocked: [beside('odd', 'a', 'b')] }, '?reason'],
    ['a wait for nothing', { blocked: [planRow('a', { reason: 'waits' })] }, '?other'],
    ['no count', { livePlans: [planRow('d', { open: '1' })] }, 'live-plans.rq'],
    ['a proof of no kind', { unwrittenProofs: [planRow('a')] }, 'unwritten-proofs.rq'],
    ['a plan of the map with no title', { map: [rowOf({ plan: at('a') })] }, 'map.rq'],
  ])('is an error, and no answer: %s', (_, rows, said) => {
    const answers = answersOf(rowsOf(rows), origins);

    expect(answers).toMatchObject({ ok: false, error: { name: 'bad-answer' } });
    expect(!answers.ok && answers.error.message).toContain(said);
  });
});
