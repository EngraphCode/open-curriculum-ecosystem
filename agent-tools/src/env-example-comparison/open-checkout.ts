/**
 * Opens a checkout for the report: what is committed comes from git, a real file from the disk.
 */
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Checkout } from './report-env-examples.js';

const SOURCE_FILES = ['*.md', '*.ts', '*.tsx', '*.json', '*.yml', ':!.agent'];
const GIT_OUTPUT_LIMIT = 256 * 1024 * 1024;

/**
 * The checkout at `root`.
 *
 * @throws When git cannot read `HEAD` there
 */
export function openCheckout(root: string): Checkout {
  const git = (...args: readonly string[]): string =>
    execFileSync('git', ['-C', root, ...args], {
      encoding: 'utf8',
      maxBuffer: GIT_OUTPUT_LIMIT,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  return {
    tree: git('ls-tree', '-r', '-z', 'HEAD'),
    sources: git('grep', '-Ihe', '', 'HEAD', '--', ...SOURCE_FILES),
    committed: (path) => git('show', `HEAD:${path}`),
    real: (path) => {
      const file = join(root, path);
      return lstatSync(file, { throwIfNoEntry: false }) === undefined
        ? undefined
        : readFileSync(file, 'utf8');
    },
  };
}
