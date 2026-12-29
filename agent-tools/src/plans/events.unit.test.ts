/** Proves that a row of what has happened is read whole or refused, from invented rows of its query. */

import type { Row } from '@oaknational/graph-validate';
import { describe, expect, it } from 'vitest';

import { readEvent } from './events.js';
import { originsOf, planRow } from './test-helpers/answer-rows.js';

const origins = originsOf('a');

describe('a row of what has happened', () => {
  it.each<[string, Row]>([
    [
      'an event that is not known',
      planRow('a', {
        event: 'odd',
        count: '3',
        done: '3',
        appetite: '3',
        as: 'met',
        isDropped: 'false',
      }),
    ],
    [
      'an end of which it is not said whether the plan was dropped',
      planRow('a', { event: 'ended', as: 'met' }),
    ],
    [
      'repairs of which it is not said how many are done',
      planRow('a', { event: 'repaired', count: '3' }),
    ],
    ['an appetite used up, without the appetite', planRow('a', { event: 'appetite', count: '1' })],
  ])('is an error, and no answer: %s', (_, row) => {
    const event = readEvent(row, origins);

    expect(event).toMatchObject({ ok: false, error: { name: 'bad-answer' } });
    expect(!event.ok && event.error.message).toContain('?event');
  });
});
