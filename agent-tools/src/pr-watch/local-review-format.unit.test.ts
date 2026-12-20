import { describe, expect, it } from 'vitest';

import { verdictOf } from './local-review-format.js';

/**
 * The verdict a local review's report states: its last non-blank line, in
 * the exact form, with a member of the closed set; anything that could hide
 * or forge a verdict refused by name.
 */

const FINDINGS = ['## Code Review Summary', '', '**Scope**: the merge tool', '', 'No findings.'];

function report(...lines: readonly string[]): string {
  return [...FINDINGS, '', ...lines].join('\n');
}

describe('verdictOf', () => {
  it.each([['APPROVED'], ['APPROVED WITH SUGGESTIONS'], ['CHANGES REQUESTED']])(
    'reads the verdict %s from the last non-blank line',
    (verdict) => {
      const line = `**Verdict**: ${verdict}`;

      expect(verdictOf(`${report(line)}\n\n`)).toStrictEqual({ verdict });
    },
  );

  it.each([
    ['contains a carriage return', report('**Verdict**: APPROVED\r')],
    ['contains a carriage return', report('**Verdict**: APPROVED').replaceAll('\n', '\r\n')],
    ['contains a line separator (U+2028)', report('a\u2028**Verdict**: APPROVED')],
    ['contains a paragraph separator (U+2029)', report('a\u2029b', '**Verdict**: APPROVED')],
    ['contains a zero-width character (U+200B)', report('**Verdict**: APPROVED\u200B')],
    ['contains a zero-width character (U+200C)', report('a\u200Cb', '**Verdict**: APPROVED')],
    ['contains a zero-width character (U+200D)', report('a\u200Db', '**Verdict**: APPROVED')],
    ['contains a zero-width character (U+2060)', report('a\u2060b', '**Verdict**: APPROVED')],
    ['contains a zero-width character (U+FEFF)', report('\uFEFF**Verdict**: APPROVED')],
    [
      'contains an HTML comment opener (<!--)',
      report('<!--', '**Verdict**: CHANGES REQUESTED', '-->', '**Verdict**: APPROVED'),
    ],
  ])('refuses a report that %s', (refused, text) => {
    expect(verdictOf(text)).toStrictEqual({ refused });
  });

  it.each([
    ['states no verdict', report()],
    ['states its verdict above the last line', report('**Verdict**: APPROVED', 'Thanks.')],
    ['indents its verdict line', report(' **Verdict**: APPROVED')],
    [
      'quotes APPROVED in a closing fence, with a near-form CHANGES REQUESTED elsewhere',
      report('**Verdict:** CHANGES REQUESTED', '```', '**Verdict**: APPROVED', '```'),
    ],
  ])('refuses a report that %s as not ending with its verdict line', (_case, text) => {
    expect(verdictOf(text)).toStrictEqual({ refused: 'does not end with its verdict line' });
  });

  it.each([
    ['a value outside the set', report('**Verdict**: LGTM')],
    ['a trailing space', report('**Verdict**: APPROVED ')],
    ['a value in another case', report('**Verdict**: Approved')],
  ])('refuses a last verdict line with %s as outside the closed set', (_case, text) => {
    expect(verdictOf(text)).toStrictEqual({ refused: 'states a verdict outside the closed set' });
  });

  it.each([
    [
      'APPROVED in a fence above the verdict line',
      report('```', '**Verdict**: APPROVED', '```', '**Verdict**: CHANGES REQUESTED'),
    ],
    [
      'a near-form verdict above the last line',
      report('**Verdict:** CHANGES REQUESTED', '**Verdict**: APPROVED'),
    ],
    ['a verdict in prose above it', report('The verdict is APPROVED.', '**Verdict**: APPROVED')],
    [
      'the word in another case above it',
      report('VERDICT — CHANGES REQUESTED', '**Verdict**: APPROVED'),
    ],
  ])('refuses %s as a second verdict line', (_case, text) => {
    expect(verdictOf(text)).toStrictEqual({ refused: 'states a second verdict line' });
  });

  it('reads a member of the set in another case, elsewhere, as prose', () => {
    expect(
      verdictOf(report('The verdict: approved by all.', '**Verdict**: APPROVED')),
    ).toStrictEqual({ verdict: 'APPROVED' });
  });
});
