import { describe, expect, it } from 'vitest';

import { EVERY_FILE_AS_TEXT, type GitleaksRun } from './gitleaks-run.js';
import { runStagedSecretScan } from './run-staged-secret-scan.js';

/**
 * The commit's scan over an injected scanner: what it asks the scanner for, and
 * what a person who commits is told for each answer. Every answer but a clean
 * one refuses the commit.
 */

const CLEAN: GitleaksRun = { passes: true, stdout: '[]' };

/** What gitleaks reports for one finding; its text fields hold a marker that no message may show. */
function finding(file: string, line: number, rule: string): Record<string, string | number> {
  return { RuleID: rule, StartLine: line, File: file, Match: 'FOUND TEXT', Secret: 'FOUND TEXT' };
}

function scan(
  answer: GitleaksRun,
  files: { readonly index?: string; readonly missing?: string } = {},
): { exit: number; said: string; asked: (readonly string[])[] } {
  const asked: (readonly string[])[] = [];
  const said: string[] = [];
  const exit = runStagedSecretScan({
    indexFile: files.index,
    exists: (path) => path !== files.missing,
    run: (args) => {
      asked.push(args);
      return answer;
    },
    say: (message) => said.push(message),
  });
  return { exit, said: said.join(''), asked };
}

describe('runStagedSecretScan', () => {
  it('asks for what is staged, redacted, with its errors logged', () => {
    const { asked } = scan(CLEAN);

    expect(asked.flat()).toEqual(
      expect.arrayContaining([
        'git',
        '--staged',
        '--redact=100',
        '--log-level=debug',
        '--ignore-gitleaks-allow',
        '--config=./.gitleaks.toml',
      ]),
    );
  });

  it('passes a clean scan and says nothing', () => {
    expect(scan(CLEAN)).toMatchObject({ exit: 0, said: '' });
  });

  it('refuses each finding by its file, line and rule, and shows none of its text', () => {
    const report = [finding('src/a.ts', 3, 'github-pat'), finding('notes/b c.md', 12, 'jwt')];
    const { exit, said } = scan({ passes: false, stdout: JSON.stringify(report) });

    expect(exit).toBe(1);
    expect(said).toContain('src/a.ts:3 (rule github-pat)');
    expect(said).toContain('notes/b c.md:12 (rule jwt)');
    expect(said).toContain('stage the file again');
    expect(said).not.toContain('FOUND TEXT');
  });

  it('says how a git commit id is written, so that nobody takes it out', () => {
    const report = [finding('notes/a.md', 3, 'generic-api-key')];
    const { exit, said } = scan({ passes: false, stdout: JSON.stringify(report) });

    expect(exit).toBe(1);
    expect(said).toContain('git commit id');
    expect(said).toContain('git cat-file -t <its first nine characters>');
    expect(said).toContain('write those nine characters');
  });

  it.each([
    ['found nothing before its error', '[]'],
    ['printed no report', ''],
    ['printed a report of another form', '{"findings":1}'],
  ])('refuses a scanner that failed and %s', (_case, stdout) => {
    const { exit, said } = scan({ passes: false, stdout });

    expect(exit).toBe(1);
    expect(said).toContain('gave no list of findings');
  });

  it('refuses when the index that git names is not there', () => {
    const { exit, said } = scan(CLEAN, {
      index: '.git/next-index.lock',
      missing: '.git/next-index.lock',
    });

    expect(exit).toBe(1);
    expect(said).toContain('.git/next-index.lock');
  });

  it('refuses, and does not scan, when the file that has git show every file as text is missing', () => {
    const { exit, said, asked } = scan(CLEAN, { missing: EVERY_FILE_AS_TEXT });

    expect(exit).toBe(1);
    expect(asked).toEqual([]);
    expect(said).toContain(`${EVERY_FILE_AS_TEXT} is missing`);
  });

  it('scans when the index that git names is there', () => {
    expect(scan(CLEAN, { index: '.git/index' })).toMatchObject({ exit: 0 });
  });
});
