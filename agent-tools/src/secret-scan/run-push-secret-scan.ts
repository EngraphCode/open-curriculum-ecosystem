/**
 * The push's secret scan: only the commits being pushed.
 *
 * The `.husky/pre-push` hook hands the command (`secret-scan-cli.ts`) git's ref
 * lines. Around the pure {@link computePushScanRanges}, this resolves the ranges
 * to scan, has gitleaks run over each, and answers non-zero if any range reports a
 * leak or an error. The full history scan stays in CI (`pnpm secrets:scan`). Both
 * read what a two-parent merge commit itself changed (`--remerge-diff`), as well
 * as ordinary commits. Both pass git's `--text`, and name the repository's own
 * configuration, `.gitleaks.toml`.
 */
import { spawnSync } from 'node:child_process';

import {
  computePushScanRanges,
  degradedScanWarning,
  type ComputePushScanRangesInput,
  type ConfiguredRemote,
} from './compute-push-scan-ranges.js';

export type PushSecretScanArgs = ComputePushScanRangesInput;

/** The non-empty lines of a git listing, trimmed. */
function listedLines(stdout: string): string[] {
  return stdout
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/**
 * Ask git which remotes are configured, and what each fetches from. Whether
 * the push destination can scope the scan is git's fact, not a guess from the
 * destination's spelling — git hands the hook a remote NAME or the destination
 * verbatim, and only these lists tell the two apart: a name by membership, a
 * URL by the repository a remote fetches from. Output is a short list git
 * controls, so capturing it is a fact about the call rather than an
 * unexamined buffer.
 */
export function readConfiguredRemotes(): ConfiguredRemote[] {
  const names = spawnSync('git', ['remote'], { encoding: 'utf8' });
  if (names.error !== undefined || names.status !== 0) {
    // No list means nothing can be treated as scopable — the safe direction:
    // the scan widens and says so, rather than building a glob that matches
    // nothing while reporting success.
    return [];
  }
  return listedLines(names.stdout).map((name) => ({ name, fetchUrl: readFetchUrl(name) }));
}

/**
 * The one URL a remote fetches from, `insteadOf` applied, as
 * `git remote get-url <name>` prints it: the first `remote.<name>.url`. Not
 * `--all`, whose further entries are push targets that populate no tracking
 * ref, and not `--push`. A read that fails leaves the remote scopable by its
 * name only, never by a URL — again the direction that widens the scan rather
 * than narrowing it on a guess.
 */
function readFetchUrl(name: string): string | undefined {
  const result = spawnSync('git', ['remote', 'get-url', name], { encoding: 'utf8' });
  if (result.error !== undefined || result.status !== 0) {
    return undefined;
  }
  return listedLines(result.stdout)[0];
}

/**
 * Parse the hook-supplied argv: `--remote <name>` and either `--refs <text>`
 * (used directly) or `--refs-file <path>` (read via the injected `readFile`,
 * keeping this function testable without touching the filesystem).
 */
export function parseArgs(
  argv: readonly string[],
  readFile: (path: string) => string,
  configuredRemotes: readonly ConfiguredRemote[],
): PushSecretScanArgs {
  let remoteName = '';
  let refsText = '';
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index + 1] ?? '';
    switch (argv[index]) {
      case '--remote':
        remoteName = value;
        index += 1;
        break;
      case '--refs':
        refsText = value;
        index += 1;
        break;
      case '--refs-file':
        refsText = value ? readFile(value) : '';
        index += 1;
        break;
      default:
        break;
    }
  }
  return { remoteName, refsText, configuredRemotes };
}

/**
 * Run `scanRange` over each computed range. `scanRange` returns true when a
 * range is clean, false when gitleaks reports a leak or fails to run. Pure
 * orchestration over an injected scanner and an injected warning sink.
 *
 * A scan that has lost its incremental range is announced through `warn`
 * BEFORE the first range runs (R6) — after the walk, an operator has already
 * spent the minutes the warning exists to explain.
 *
 * @returns the process exit code: 0 when every range is clean, 1 otherwise.
 */
export function runPushSecretScan(
  args: PushSecretScanArgs,
  scanRange: (range: string) => boolean,
  warn: (message: string) => void,
): number {
  const ranges = computePushScanRanges(args);
  const degraded = degradedScanWarning(ranges, args);
  if (degraded !== undefined) {
    warn(degraded);
  }
  let allClean = true;
  for (const range of ranges) {
    if (!scanRange(range)) {
      allClean = false;
    }
  }
  return allClean ? 0 : 1;
}

/** What gitleaks is asked for one range of commits: each one's changes, a merge's own included. */
export function pushedRangeArgs(range: string): string[] {
  return [
    'detect',
    '--redact=100',
    '--log-level=debug',
    '--config=.gitleaks.toml',
    '--source',
    '.',
    `--log-opts=--remerge-diff --text --no-color ${range}`,
  ];
}
