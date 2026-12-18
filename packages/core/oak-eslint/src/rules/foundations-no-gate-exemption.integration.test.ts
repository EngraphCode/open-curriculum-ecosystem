import { describe, expect, it } from 'vitest';

import { foundationsBlocks, reportsOf } from '../configs/test-helpers/foundations-fixture.js';
import { lintFixture } from '../configs/test-helpers/lint-fixture.js';

/**
 * No file of the foundations carries a comment that a tool reads to excuse a
 * line from mutation or from coverage. Each such comment is assembled here, so
 * that no tracked file holds one.
 */

const STRYKER = 'Stryker';
const MUTANTS_OFF = [STRYKER, 'disable'].join(' ');
const MUTANTS_ON = [STRYKER, 'restore'].join(' ');
const UNCOVERED = (tool: string, hint: string): string => [tool, 'ignore', hint].join(' ');

const REFUSED = { line: 2, section: 'no-comment-excuses-a-line' };

/** Lints a text from its second line, so that a report's line is its own. */
function reports(code: string, folder = 'parts', file = 'a/index.ts') {
  const { messages } = lintFixture(foundationsBlocks(folder), `\n${code}\nrun();`, file);
  return reportsOf('foundations-no-gate-exemption', messages);
}

describe('foundations-no-gate-exemption', () => {
  it.each([
    `// ${MUTANTS_OFF} all`,
    `// ${MUTANTS_OFF} next-line all`,
    `// ${MUTANTS_OFF} next-line ArithmeticOperator: a reason given at length`,
    `// ${MUTANTS_ON} all`,
    `/* ${MUTANTS_OFF} all */`,
    `/** ${MUTANTS_OFF} all */`,
    `//${MUTANTS_OFF} all`,
    `/* ${UNCOVERED('v8', 'next')} */`,
    `/* ${UNCOVERED('v8', 'if')} */`,
    `/* ${UNCOVERED('v8', 'else')} */`,
    `/* ${UNCOVERED('v8', 'file')} */`,
    `/* ${UNCOVERED('v8', 'start')} */`,
    `/* ${UNCOVERED('v8', 'stop')} */`,
    `// ${UNCOVERED('v8', 'next')}`,
    `/** ${UNCOVERED('v8', 'next')} */`,
    `/* ${UNCOVERED('c8', 'next')} */`,
    `/* ${UNCOVERED('istanbul', 'next')} */`,
    `/* ${UNCOVERED('node:coverage', 'next')} */`,
    `/* ${UNCOVERED('v8', 'next')} -- a reason given at length */`,
    `/* the lines below are left out: ${UNCOVERED('v8', 'start')} */`,
  ])('refuses: %s', (comment) => {
    expect(reports(comment)).toStrictEqual([REFUSED]);
  });

  it.each(
    ['istanbul', 'c8', 'v8', 'node:coverage'].flatMap((tool) =>
      ['start', 'stop'].map((hint) => [tool, hint]),
    ),
  )('refuses the range hint of %s, %s, anywhere in a line', (tool, hint) => {
    expect(reports(`run('${UNCOVERED(tool, hint)}');`)).toStrictEqual([REFUSED]);
  });

  it('refuses a coverage range opened in a string, which the coverage tool reads by line', () => {
    expect(reports(`run('${UNCOVERED('v8', 'start')}');`)).toStrictEqual([REFUSED]);
  });

  it('refuses a coverage range broken by a lone carriage return, which the coverage tool reads as one line', () => {
    expect(reports(`/* ${['v8', 'ignore'].join(' ')}\r${'start'} */`)).toStrictEqual([REFUSED]);
  });

  it.each([
    '// a mutant is killed by a test',
    `// ${STRYKER} mutates this file, and its tests kill every mutant`,
    '// a line the tests do not reach is a line no caller reaches',
    '// v8 runs this file; a hint to ignore a line is refused here',
    '/* coverage of every line is the gate */',
    `run('${MUTANTS_OFF} all');`,
  ])('passes: %s', (code) => {
    expect(reports(code)).toStrictEqual([]);
  });

  it.each([
    ['parts', 'a/index.ts'],
    ['parts', 'a/index.unit.test.ts'],
    ['parts', 'vitest.config.ts'],
    ['top', 'heap/a/index.ts'],
    ['test-support', 'seeded/index.ts'],
    ['proofs', 'timing/run.ts'],
  ])('is on in %s, %s', (folder, file) => {
    expect(reports(`// ${MUTANTS_OFF} all`, folder, file)).toStrictEqual([REFUSED]);
  });
});
