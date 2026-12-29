/**
 * `claims heartbeat --doing`: which words are taken, and what the command says.
 */
import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { heartbeatReport, parseDoing } from '../../src/collaboration-state/claim-heartbeat';
import { parseOptions } from '../../src/collaboration-state/cli-options';
import { DOING_MAX_CHARACTERS } from '../../src/claude/statusline-doing';

describe('parseDoing', () => {
  it('gives the words as one line, without control characters', () => {
    expect(parseDoing('  reading\nthe\u001b\u0007 logs\u2028now ')).toStrictEqual({
      ok: true,
      value: 'reading the logs now',
    });
  });

  it('takes words of the greatest length', () => {
    expect(parseDoing('a'.repeat(DOING_MAX_CHARACTERS)).ok).toBe(true);
  });

  it('refuses longer words and gives the limit and their length', () => {
    const refused = parseDoing('a'.repeat(DOING_MAX_CHARACTERS + 1));
    const reason = refused.ok ? '' : refused.error.message;
    expect(reason).toContain(String(DOING_MAX_CHARACTERS));
    expect(reason).toContain(String(DOING_MAX_CHARACTERS + 1));
  });

  it('refuses words that leave nothing to show', () => {
    expect(parseDoing(' \u0007 ').ok).toBe(false);
  });
});

describe('heartbeatReport', () => {
  it('names the claim', () => {
    expect(heartbeatReport('a-claim', ok(undefined))).toContain('a-claim');
  });

  it('gives the claim and the reason where the words were not written', () => {
    const report = heartbeatReport('a-claim', err(new Error('no room')));
    expect(report).toContain('a-claim');
    expect(report).toContain('no room');
  });
});

describe('--doing on the command line', () => {
  it.each([[['--doing']], [['--doing', '--repo-root', '.']]])(
    'is refused as a missing value where it is given as %j',
    (given) => {
      expect(() => parseOptions(['claims', 'heartbeat', ...given])).toThrow(/--doing/u);
    },
  );
});
