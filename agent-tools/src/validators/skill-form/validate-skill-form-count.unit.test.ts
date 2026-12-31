/**
 * Unit tests for the number of skills at which the validator asks for a review.
 *
 * @remarks
 * The number is passed in, so the tests state the behaviour and never depend on
 * the number the estate holds today. A request is read for the values it
 * carries, never for its prose.
 */

import { describe, expect, it } from 'vitest';

import { skillCountReviewLines } from './validate-skill-form-count.js';

describe('skillCountReviewLines', () => {
  it.each([34, 35])('asks for nothing at %i skills when the number is 35', (skillCount) => {
    expect(skillCountReviewLines(skillCount, 35)).toEqual([]);
  });

  it('asks for a review with one skill more, naming the count and the number', () => {
    const asked = skillCountReviewLines(36, 35).join('\n');

    expect(asked).toContain('To review:');
    expect(asked).toContain('36');
    expect(asked).toContain('35');
  });
});
