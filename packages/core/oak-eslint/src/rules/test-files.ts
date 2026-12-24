import path from 'node:path';
import { minimatch } from 'minimatch';

/**
 * The files that run as part of a test or a check, for each rule that refuses
 * something in all of them: the tests, and also the setup files, helpers and
 * fixtures that a test runs through.
 */
const FILES_THAT_TESTS_RUN: readonly string[] = [
  '**/*.test.*',
  '**/*.spec.*',
  '**/tests/**',
  '**/test-helpers/**',
  '**/__tests__/**',
  '**/test-*.ts',
  '**/*.test-support.*',
  '**/smoke-tests/**',
  '**/e2e-tests/**',
  '**/*setup.ts',
  '**/*fixture*.ts',
];

/**
 * Product code whose name has the shape of a test's file. The fixture glob also
 * reaches files that no test owns, such as `packages/libs/sentry-node/src/fixture.ts`
 * and the code generator's `generate-*-fixtures.ts`, so a rule that refuses what
 * product code may do needs more entries here.
 */
const PRODUCT_FILES: readonly string[] = [
  '**/oak-curriculum-mcp-streamable-http/src/app/oauth-and-caching-setup.ts',
  '**/oak-curriculum-mcp-streamable-http/src/test-error/test-error-route.ts',
];

/**
 * Whether a file runs as part of a test or a check.
 *
 * @param filename - The file's path, as ESLint gives it.
 * @returns True for a test, a setup file, a helper or a fixture.
 */
export function isFileThatTestsRun(filename: string): boolean {
  const posixPath = filename.split(path.sep).join('/');
  const matches = (glob: string) => minimatch(posixPath, glob, { dot: true });
  return FILES_THAT_TESTS_RUN.some(matches) && !PRODUCT_FILES.some(matches);
}
