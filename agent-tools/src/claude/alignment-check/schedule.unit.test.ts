import { describe, expect, it } from 'vitest';

import {
  afterFailure,
  afterNoCheck,
  afterReport,
  begun,
  isDue,
  looksSince,
  parseState,
} from './schedule.js';

const BEGAN = new Date('2000-01-01T10:00:00.000Z');

const WAIT_MS = 90 * 60_000;

const DIGESTS = { branches: 'pushed', worktrees: { '/w/lane': 'local' } };

function at(time: string): Date {
  return new Date(`2000-01-01T${time}.000Z`);
}

describe('when a check is due', () => {
  it('is due where there was none before', () => {
    expect(isDue(undefined, BEGAN, WAIT_MS)).toBe(true);
  });

  it.each([
    ['one that gave a report', afterReport(BEGAN, DIGESTS, WAIT_MS)],
    ['a look that found nothing', afterNoCheck(begun(undefined, BEGAN), BEGAN, WAIT_MS)],
  ])('is due one minimum wait after the beginning of %s, and not before', (_case, state) => {
    expect(isDue(state, at('11:29:59'), WAIT_MS)).toBe(false);
    expect(isDue(state, at('11:30:00'), WAIT_MS)).toBe(true);
  });

  it.each([1, 90])(
    'is not due while one runs, under a minimum wait of %i minutes, and is due where it was cut off',
    (minutes) => {
      const state = begun(undefined, BEGAN);
      expect(isDue(state, at('10:00:01'), minutes * 60_000)).toBe(false);
      expect(isDue(state, at('10:16:00'), minutes * 60_000)).toBe(false);
      expect(isDue(state, at('10:17:00'), minutes * 60_000)).toBe(true);
    },
  );

  it('is due where the time that is remembered lies further ahead than the minimum wait', () => {
    const state = afterReport(at('13:00:00'), DIGESTS, WAIT_MS);
    expect(isDue(state, BEGAN, WAIT_MS)).toBe(true);
  });

  it('is due ten minutes after one that failed, and still covers the time from the last report', () => {
    const reported = afterReport(BEGAN, DIGESTS, WAIT_MS);
    const state = afterFailure(begun(reported, at('11:30:00')), at('11:34:00'));
    expect(isDue(state, at('11:43:59'), WAIT_MS)).toBe(false);
    expect(isDue(state, at('11:44:00'), WAIT_MS)).toBe(true);
    expect(looksSince(state, at('11:44:00'), WAIT_MS)).toStrictEqual(BEGAN);
  });

  it('looks back one minimum wait where there was no report before', () => {
    expect(looksSince(begun(undefined, BEGAN), BEGAN, WAIT_MS)).toStrictEqual(at('08:30:00'));
  });
});

describe('the remembered state', () => {
  it('is read back as it was written', () => {
    const state = afterReport(BEGAN, DIGESTS, WAIT_MS);
    expect(parseState(JSON.stringify(state))).toStrictEqual(state);
  });

  it('is read as it was written before anything was told of what stands still', () => {
    const state = { dueAt: '2000-01-01T11:00:00.000Z', branches: 'pushed' };
    expect(parseState(JSON.stringify(state))).toStrictEqual(state);
  });

  it.each([undefined, '', 'no json', '{"dueAt":"soon"}'])(
    'counts as none where it cannot be read: %s',
    (text) => {
      expect(parseState(text)).toBeUndefined();
    },
  );
});
