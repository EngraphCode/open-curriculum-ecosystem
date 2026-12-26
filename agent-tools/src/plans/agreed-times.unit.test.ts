import { describe, expect, it } from 'vitest';

import { latestIn } from './agreed-times.js';

describe('the latest moment that a time can mean', () => {
  it.each<[string, string, readonly string[]]>([
    ['a time with its zone', '2026-01-07T09:00:00Z', ['2026-01-07T09:00:00.999Z']],
    ['a time of another zone', '2026-01-07T09:00:00+01:00', ['2026-01-07T08:00:00.999Z']],
    ['a time with no zone', '2026-01-07T09:00:00', ['2026-01-07T23:00:00.999Z']],
    ['a time with no second', '2026-01-07 09:00 UTC', ['2026-01-07T09:00:59.999Z']],
    ['a part of a second', '2026-01-07T09:00:00.25Z', ['2026-01-07T09:00:00.999Z']],
    ['a day alone', '2026-01-07', ['2026-01-08T13:59:59.999Z']],
    ['a day with a time that there is not', '2026-01-07T29:00', ['2026-01-08T13:59:59.999Z']],
    ['a day in a text', 'on 2026-01-07, by the owner', ['2026-01-08T13:59:59.999Z']],
    [
      'two days',
      '2026-01-07 or 2026-01-09',
      ['2026-01-08T13:59:59.999Z', '2026-01-10T13:59:59.999Z'],
    ],
    ['no such day', '2026-13-01', []],
    ['no day', 'yes', []],
  ])('of %s', (_, value, latest) => {
    expect(latestIn(value)).toStrictEqual(latest);
  });
});
