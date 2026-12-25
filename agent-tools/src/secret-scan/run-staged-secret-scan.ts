/**
 * The commit's secret scan: what is staged, before it is in a commit.
 *
 * It reads the index that git commits from. git names that index to its hooks in
 * `GIT_INDEX_FILE`, and `git commit <path>` and `git commit -a` name one of their
 * own; gitleaks passes the variable on to the git it runs.
 */
import { z } from 'zod';

import { parseJsonTextResult } from '../core/json.js';
import { type PathExists } from '../core/path-exists.js';
import { EVERY_FILE_AS_TEXT, type GitleaksRun } from './gitleaks-run.js';

/** What the staged scan needs from its host. */
export interface StagedSecretScan {
  /** The index git names in `GIT_INDEX_FILE`, or undefined when the scan is run by hand. */
  readonly indexFile: string | undefined;
  /** Existence probe for the index and for the attributes file. */
  readonly exists: PathExists;
  /** Runs gitleaks with these arguments. */
  readonly run: (args: readonly string[]) => GitleaksRun;
  /** Prints to the person who commits. */
  readonly say: (message: string) => void;
}

/**
 * The report goes to standard output as JSON, which holds the file, line and rule of each finding.
 * The configuration is named with `./`, so that gitleaks reads that file too when it is staged.
 */
const STAGED_SCAN_ARGS = [
  'git',
  '--staged',
  '--redact=100',
  '--log-level=debug',
  '--ignore-gitleaks-allow',
  '--config=./.gitleaks.toml',
  '--report-format=json',
  '--report-path=-',
  '.',
];

/** The three fields of a finding that are shown. The others can hold text of the file. */
const findingsSchema = z.array(
  z.object({ RuleID: z.string(), File: z.string(), StartLine: z.number() }),
);

/** One line for each finding in a report; none when the report is not one of findings. */
function findingLines(report: string): string[] {
  const parsed = parseJsonTextResult(report, 'the gitleaks report');
  const findings = findingsSchema.safeParse(parsed.ok ? parsed.value : undefined);
  return findings.success
    ? findings.data.map(
        ({ File, StartLine, RuleID }) => `  ${File}:${StartLine} (rule ${RuleID})\n`,
      )
    : [];
}

/**
 * Scan what is staged. A finding, an error of the scanner, and an index or an
 * attributes file that is not there each refuse the commit: git reads a missing
 * index as an empty one, and says nothing of a missing attributes file.
 *
 * @returns the process exit code: 0 when the scan is clean, 1 otherwise.
 */
export function runStagedSecretScan({ indexFile, exists, run, say }: StagedSecretScan): number {
  if (!exists(EVERY_FILE_AS_TEXT)) {
    say(
      `The secret scan did not run: ${EVERY_FILE_AS_TEXT} is missing. ` +
        'Restore it from git, then commit again.\n',
    );
    return 1;
  }
  if (indexFile !== undefined && !exists(indexFile)) {
    say(`The secret scan cannot read what is staged: there is no index at ${indexFile}.\n`);
    return 1;
  }
  const { passes, stdout } = run(STAGED_SCAN_ARGS);
  if (passes) {
    return 0;
  }
  const lines = findingLines(stdout);
  say(
    lines.length === 0
      ? 'The secret scan did not pass and gave no list of findings, so nothing is committed. ' +
          'The lines above say why.\n'
      : `What looks like a secret is staged:\n${lines.join('')}` +
          'Nothing is committed. Take the value out, stage the file again, then commit again.\n' +
          'If the value is a git commit id (`git cat-file -t <its first nine characters>` ' +
          'prints `commit`), it is no secret: write those nine characters.\n' +
          'Use a placeholder in an example, and keep real credentials only in .env files.\n',
  );
  return 1;
}
