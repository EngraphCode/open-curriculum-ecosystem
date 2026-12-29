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

describe('what is ready and what is not', () => {
  it('gives what nothing blocks in the order of the query, and each blocker under the rest', () => {
    const { ready, notReady } = print({
      candidates: [planRow('d'), planRow('c'), planRow('b')],
      blocked: [beside('waits', 'c', 'a'), beside('waits', 'c', 'e')],
    });

    expect(ready).toStrictEqual(['Ready (2)', '- The d (alpha/d.md)', '- The b (alpha/b.md)']);
    expect(notReady).toStrictEqual([
      'Not ready (1)',
      '- The c (alpha/c.md)',
      '  - waits for The a (alpha/a.md)',
      '  - waits for The e (alpha/e.md)',
    ]);
  });

  it('gives the first of two that conflict, and holds the other back', () => {
    const { ready, notReady } = print({
      candidates: [planRow('b'), planRow('a')],
      blocked: [beside('conflicts', 'a', 'b'), beside('conflicts', 'b', 'a')],
    });

    expect(ready).toStrictEqual(['Ready (1)', '- The b (alpha/b.md)']);
    expect(notReady).toStrictEqual([
      'Not ready (1)',
      '- The a (alpha/a.md)',
      '  - cannot run beside The b (alpha/b.md)',
    ]);
  });

  it('is not held back by a conflict with a plan that is itself not ready', () => {
    const { ready } = print({
      candidates: [planRow('b'), planRow('a')],
      blocked: [
        beside('waits', 'b', 'c'),
        beside('conflicts', 'a', 'b'),
        beside('conflicts', 'b', 'a'),
      ],
    });

    expect(ready).toStrictEqual(['Ready (1)', '- The a (alpha/a.md)']);
  });

  it('says none where there is nothing', () => {
    expect(print({})).toStrictEqual({
      requests: [],
      requestsNotLookedUp: [],
      inProgress: ['In progress (0)', 'none'],
      ready: ['Ready (0)', 'none'],
      notReady: ['Not ready (0)', 'none'],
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
    const { ready } = print({
      candidates: [rowOf({ plan: at('a'), title: 'one\nReady (9)' })],
    });

    expect(ready[1]).toBe(String.raw`- one\nReady (9) (alpha/a.md)`);
  });
});

describe('what is in progress, and what nobody acts on', () => {
  it('counts the work of each live delivery plan, and names those in which nothing can be done', () => {
    const { inProgress, nobodyActing } = print({
      candidates: [planRow('a')],
      livePlans: [live('b', '1'), live('c', '2', '1'), live('d', '0', '3', '1')],
      idle: [planRow('e')],
      map: [planRow('a', { parent: at('b') })],
    });

    expect(inProgress).toStrictEqual([
      'In progress (3)',
      '- The b (alpha/b.md): 1 open, 0 done, 0 stopped',
      '- The c (alpha/c.md): 2 open, 1 done, 0 stopped',
      '- The d (alpha/d.md): 0 open, 3 done, 1 stopped',
    ]);
    expect(nobodyActing).toStrictEqual([
      'Stated with nobody acting (3)',
      '- The c (alpha/c.md): has open work, and none of it is ready',
      '- The d (alpha/d.md): its work has all ended, and it is still live',
      '- The e (alpha/e.md): is active and has no live delivery plan',
    ]);
  });
});

/** The live plans in progress, where one has the extra place. */
const holder = (alone: string, taken: string): readonly string[] =>
  print({
    livePlans: [
      planRow('b', {
        open: '1',
        done: '0',
        stopped: '0',
        because: 'None can stop.',
        until: 'The lock closes.',
        alone,
        taken,
        places: '4',
      }),
    ],
    candidates: [planRow('a')],
    map: [planRow('a', { parent: at('b') })],
  }).inProgress;
const holderLine =
  '- The b (alpha/b.md): 1 open, 0 done, 0 stopped. It has the extra place. Because: "None can stop." Until: "The lock closes."';

describe('who has the extra place', () => {
  it('gives its reason and its end, for people to judge', () => {
    expect(holder('false', '4')).toStrictEqual(['In progress (1)', holderLine]);
    expect(holder('true', '4')).toStrictEqual(['In progress (1)', holderLine]);
  });

  it('says that an ordinary place seems free where one repository is read alone', () => {
    expect(holder('true', '2')).toStrictEqual([
      'In progress (1)',
      `${holderLine} An ordinary place seems free: 2 of the 4 are taken here. This run reads one repository alone, and others may hold live plans, so only a run that reads all the repositories of the project can refuse this`,
    ]);
  });
});

describe('the proofs that nobody writes yet', () => {
  it('names the file that is not there, or the criterion whose proof names no file', () => {
    const { unwrittenProofs } = print({
      unwrittenProofs: [
        planRow('b', { kind: 'test', criterion: 'It is lent.', file: 'alpha/b.test.ts' }),
        planRow('a', { kind: 'lint', criterion: 'It is found.' }),
      ],
    });

    expect(unwrittenProofs).toStrictEqual([
      'Proofs that nobody writes yet (2)',
      '- The a (alpha/a.md): the `lint` of "It is found." names no file in `runs` yet',
      '- The b (alpha/b.md): it is proved by `alpha/b.test.ts`, which is not there',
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
    ['a candidate with no plan', { candidates: [rowOf({ title: 'x' })] }, 'candidates.rq'],
    ['a plan that is not of this run', { idle: [planRow('z')] }, 'idle.rq'],
    [
      'a yielded plan with no title',
      { yielded: [rowOf({ plan: at('a'), alone: 'true' })] },
      'yielded.rq',
    ],
    [
      'a yielded plan of which it is not said how it was read',
      { yielded: [planRow('a')] },
      '?alone',
    ],
    ['a reason it does not know', { blocked: [beside('odd', 'a', 'b')] }, '?reason'],
    ['a wait for nothing', { blocked: [planRow('a', { reason: 'waits' })] }, '?other'],
    ['no count', { livePlans: [planRow('d', { open: '1' })] }, 'live-plans.rq'],
    [
      'an extra place with no end',
      {
        livePlans: [
          planRow('d', {
            open: '1',
            done: '0',
            stopped: '0',
            because: 'x',
            alone: 'true',
            taken: '1',
            places: '4',
          }),
        ],
      },
      '?until',
    ],
    [
      'an extra place, and no number of the ordinary ones',
      {
        livePlans: [
          planRow('d', {
            open: '1',
            done: '0',
            stopped: '0',
            because: 'x',
            until: 'y',
            alone: 'true',
            taken: '1',
          }),
        ],
      },
      '?places',
    ],
    ['a proof of no kind', { unwrittenProofs: [planRow('a')] }, 'unwritten-proofs.rq'],
    ['a plan of the map with no title', { map: [rowOf({ plan: at('a') })] }, 'map.rq'],
  ])('is an error, and no answer: %s', (_, rows, said) => {
    const answers = answersOf(rowsOf(rows), origins);

    expect(answers).toMatchObject({ ok: false, error: { name: 'bad-answer' } });
    expect(!answers.ok && answers.error.message).toContain(said);
  });
});
