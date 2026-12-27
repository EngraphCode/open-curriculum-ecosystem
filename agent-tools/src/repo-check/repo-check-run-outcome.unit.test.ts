import { describe, expect, it } from 'vitest';

import { markdownlintArgs, prettierArgs } from './repo-check-files.js';
import { combinedExitCode, failedRunLines } from './repo-check-run-outcome.js';

describe('failedRunLines', () => {
  it('names each failed run by its place, its exit status and its first and last file', () => {
    const runs = [
      prettierArgs('check', ['a.md', 'b.md', 'c.md']),
      prettierArgs('check', ['d.md']),
      prettierArgs('check', ['e.md', 'f.md']),
    ];
    expect(failedRunLines(runs, [1, 0, 137])).toStrictEqual([
      'run 1 of 3 failed, exit 1: a.md to c.md',
      'run 3 of 3 failed, exit 137: e.md to f.md',
    ]);
  });

  it('names none when every run passed', () => {
    expect(failedRunLines([markdownlintArgs('check', ['a.md'])], [0])).toStrictEqual([]);
  });
});

describe('combinedExitCode', () => {
  it('passes when every run passed', () => {
    expect(combinedExitCode([0, 0, 0])).toBe(0);
  });

  it('gives the first failing status when any run failed', () => {
    expect(combinedExitCode([0, 2, 1])).toBe(2);
  });

  it('passes when nothing ran', () => {
    expect(combinedExitCode([])).toBe(0);
  });
});
