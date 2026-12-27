/**
 * The secret scan's command, for the two git hooks that call it.
 *
 * - `--staged` (`.husky/pre-commit`): what is staged, before it is in a commit.
 * - `--remote <destination> --refs-file <path>` (`.husky/pre-push`): the commits
 *   being pushed, the destination as git names it (a remote name, or a URL or
 *   path verbatim) and git's ref lines in a file. A file, and not a multi-line
 *   value, so that the text survives pnpm's argument handling as one token.
 *
 * It exits non-zero for a finding, for an error and where gitleaks is not at a
 * trusted place. CI, which installs nothing before it scans, has a script of its own
 * (`scan-new-commits.sh`). `pnpm secrets:scan`, by hand, reads the whole history. This
 * file is the program alone; what it calls lives in the modules beside it.
 */
import { existsSync, readFileSync } from 'node:fs';

import { gitRunAt, type GitRunOutput } from '../core/repository-paths.js';
import { resolveTrustedGitleaks } from '../core/trusted-gitleaks.js';
import { runGitleaks } from './gitleaks-run.js';
import {
  parseArgs,
  pushedRangeArgs,
  readConfiguredRemotes,
  runPushSecretScan,
} from './run-push-secret-scan.js';
import { runStagedSecretScan } from './run-staged-secret-scan.js';

function say(message: string): void {
  process.stderr.write(message);
}

/** Run git where the scan is run. */
function git(args: readonly string[]): GitRunOutput {
  return gitRunAt(process.cwd())(args, '');
}

/** The commit's scan, by the gitleaks at this path. */
function scanStaged(gitleaks: string): number {
  return runStagedSecretScan({
    indexFile: process.env.GIT_INDEX_FILE,
    exists: existsSync,
    run: (args) => runGitleaks(gitleaks, args),
    say,
  });
}

/** Read the hook's arguments, find gitleaks and run the scan they name. */
function main(argv: readonly string[]): number {
  const staged = argv.includes('--staged');
  if (staged && argv.length > 1) {
    say('--staged takes no other argument: it scans what is staged, and nothing else.\n');
    return 1;
  }
  const pushed = staged
    ? undefined
    : parseArgs(argv, (path) => readFileSync(path, 'utf8'), readConfiguredRemotes(git));
  const gitleaks = resolveTrustedGitleaks();
  if (!gitleaks.ok) {
    say(`${gitleaks.error.message}\n`);
    return 1;
  }
  return pushed === undefined
    ? scanStaged(gitleaks.value)
    : runPushSecretScan(pushed, {
        git,
        scanRange: (range) => runGitleaks(gitleaks.value, pushedRangeArgs(range)).passes,
        say,
      });
}

process.exit(main(process.argv.slice(2)));
