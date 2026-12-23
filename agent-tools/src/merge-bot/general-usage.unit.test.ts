import { describe, expect, it } from 'vitest';

import { GENERAL_USAGE } from './general-usage.js';
import { PULL_REQUEST_VERBS, VALUE_FLAGS } from './pull-request-request.js';

/** The general help as a reader scans it: line by line, by the first word. */
const lines = GENERAL_USAGE.trimEnd().split('\n');

function linesFor(name: string): readonly string[] {
  return lines.filter((line) => line.trim().split(' ')[0] === name);
}

describe('the general help of merge-bot', () => {
  it('is short enough to read whole', () => {
    expect(lines.length).toBeLessThanOrEqual(40);
  });

  it.each(PULL_REQUEST_VERBS)(
    'lists the pull-request verb %s once, with every flag it needs',
    (verb) => {
      const found = linesFor(verb);

      expect(found).toHaveLength(1);
      for (const flag of VALUE_FLAGS[verb]) {
        expect(found[0]).toContain(flag);
      }
    },
  );
});
