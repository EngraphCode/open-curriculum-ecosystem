import { unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  failureMessage,
  readReport,
  reportMessage,
  reportName,
  reportsToRemove,
} from './report.js';

function output(overrides: Record<string, unknown>): string {
  return JSON.stringify({ is_error: false, subtype: 'success', result: 'aligned', ...overrides });
}

describe('readReport', () => {
  it('gives the last message of the agent', () => {
    expect(unwrap(readReport(output({ result: '\naligned\n' })))).toBe('aligned');
  });

  it.each([
    ['nothing was printed', '', 'without a report'],
    ['the agent failed', output({ is_error: true, subtype: 'error_during_execution' }), 'error'],
    ['the report is empty', output({ result: ' ' }), 'empty'],
  ])('says why there is none where %s', (_case, stdout, words) => {
    expect(unwrapErr(readReport(stdout))).toContain(words);
  });
});

describe('what the session is shown', () => {
  it('holds a report of 6,000 characters whole, and where it is kept', () => {
    const report = 'x'.repeat(6_000);
    const message = reportMessage(report, 'reports/one.md', [], 'the count', 'a note');
    expect(message).toContain(report);
    expect(message).toContain('reports/one.md');
    expect(message).toContain('a note');
  });

  it('cuts a very long report below what a hook may show, and says so', () => {
    const count = `counted ${'n'.repeat(2_400)} to its end`;
    const unreadable = ['/w/a: git ended', '/w/b: git ended'];
    const note = `noted ${'m'.repeat(1_500)} to its end`;
    const message = reportMessage('x'.repeat(20_000), 'reports/one.md', unreadable, count, note);
    expect(message).toContain(note);
    expect(message).toContain(count);
    expect(message.length).toBeLessThan(10_000);
    expect(message).toContain('Cut here');
  });

  it('says a failure in one line, and when the next try can begin', () => {
    const message = failureMessage('it broke\nin two', 20 * 60_000);
    expect(message.trimEnd()).not.toContain('\n');
    expect(message).toContain('20 minutes');
  });
});

describe('reportsToRemove', () => {
  it('keeps the twenty newest, and names no other file', () => {
    const names = Array.from({ length: 22 }, (_, hour) =>
      reportName(new Date(Date.UTC(2000, 0, 1, hour))),
    );
    expect(reportsToRemove(['notes.md', ...names])).toStrictEqual([names[1], names[0]]);
  });
});
