/**
 * Unit tests for the skill-form validator's verdict: the inspection's result
 * goes in, the exit code and the lines to print come out.
 *
 * @remarks
 * The lines are read for the values the inspection carried (a count, a
 * finding's file, a reason), never for their prose.
 */

import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { describeVerdict } from './validate-skill-form-verdict.js';

/** A number no count in these tests passes, so no review is asked for. */
const ROOMY = 100;

/** What opens the request for a review. */
const REQUEST = 'To review:';

describe('describeVerdict', () => {
  it('exits 0 with one line that carries both counts when nothing was found', () => {
    const verdict = describeVerdict(
      ok({ skillCount: 41, evalsFolderCount: 7, findings: [] }),
      ROOMY,
    );

    expect(verdict.exitCode).toBe(0);
    expect(verdict.errorLines).toEqual([]);
    expect(verdict.outputLines).toHaveLength(1);
    expect(verdict.outputLines[0]).toContain('41');
    expect(verdict.outputLines[0]).toContain('7');
  });

  it('exits 1 and prints every finding when a skill breaks a standard', () => {
    const verdict = describeVerdict(
      ok({
        skillCount: 2,
        evalsFolderCount: 1,
        findings: [
          {
            file: 'first/SKILL-CANONICAL.md',
            standard: 'description-length',
            measured: 'first-measured',
            limit: 'first-limit',
          },
          {
            file: 'second/evals/evals.json',
            standard: 'evals-json-present',
            measured: 'second-measured',
            limit: 'second-limit',
          },
        ],
      }),
      ROOMY,
    );

    const printed = verdict.errorLines.join('\n');
    expect(verdict.exitCode).toBe(1);
    expect(verdict.outputLines).toEqual([]);
    expect(printed).toContain('first/SKILL-CANONICAL.md');
    expect(printed).toContain('first-measured');
    expect(printed).toContain('second/evals/evals.json');
    expect(printed).toContain('second-limit');
  });

  it('exits 0 and asks for a review when there is one skill more than the number', () => {
    const verdict = describeVerdict(ok({ skillCount: 36, evalsFolderCount: 0, findings: [] }), 35);

    const printed = verdict.outputLines.join('\n');
    expect(verdict.exitCode).toBe(0);
    expect(verdict.errorLines).toEqual([]);
    expect(printed).toContain(REQUEST);
    expect(printed).toContain('36');
    expect(printed).toContain('35');
  });

  it('asks for no review when there are as many skills as the number', () => {
    const verdict = describeVerdict(ok({ skillCount: 35, evalsFolderCount: 0, findings: [] }), 35);

    expect(verdict.exitCode).toBe(0);
    expect(verdict.outputLines.join('\n')).not.toContain(REQUEST);
  });

  it('exits 1 for a finding, and prints the request for a review beside it', () => {
    const verdict = describeVerdict(
      ok({
        skillCount: 36,
        evalsFolderCount: 0,
        findings: [
          {
            file: 'a/SKILL-CANONICAL.md',
            standard: 'description-length',
            measured: 'a-measured',
            limit: 'a-limit',
          },
        ],
      }),
      35,
    );

    const printed = verdict.errorLines.join('\n');
    expect(verdict.exitCode).toBe(1);
    expect(verdict.outputLines).toEqual([]);
    expect(printed).toContain('1 finding(s)');
    expect(printed).toContain('a/SKILL-CANONICAL.md');
    expect(printed).toContain(REQUEST);
  });

  it('exits 2 and prints every reason when the scan could not be made', () => {
    const verdict = describeVerdict(err(['the first reason', 'the second reason']), ROOMY);

    const printed = verdict.errorLines.join('\n');
    expect(verdict.exitCode).toBe(2);
    expect(verdict.outputLines).toEqual([]);
    expect(printed).toContain('the first reason');
    expect(printed).toContain('the second reason');
  });
});
