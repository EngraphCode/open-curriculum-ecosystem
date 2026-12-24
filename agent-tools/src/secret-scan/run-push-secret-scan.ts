/**
 * The push's secret scan: only the commits being pushed.
 *
 * The `.husky/pre-push` hook hands the command (`secret-scan-cli.ts`) git's ref
 * lines. Around the pure {@link computePushScanRanges}, this resolves the ranges
 * to scan, has gitleaks run over each, and answers non-zero if any range reports a
 * leak or an error. The full history scan stays in CI (`pnpm secrets:scan`). Both
 * read what a two-parent merge commit itself changed (`--remerge-diff`), as well
 * as ordinary commits, and refuse a merge of three or more parents. Both pass git's
 * `--text`, name the repository's own configuration, `.gitleaks.toml`, and have
 * gitleaks take no notice of a comment that asks it to leave a line out.
 */
import { spawnSync } from 'node:child_process';

import {
  computePushScanRanges,
  degradedScanWarning,
  type ComputePushScanRangesInput,
  type ConfiguredRemote,
} from './compute-push-scan-ranges.js';

export type PushSecretScanArgs = ComputePushScanRangesInput;

/** What the scan of a push needs from its host. */
export interface PushScanHost {
  /** What git prints for these arguments; undefined when it fails. */
  readonly git: (args: readonly string[]) => string | undefined;
  /** Whether gitleaks finds the range clean: false for a finding or an error. */
  readonly scanRange: (range: string) => boolean;
  /** Prints to the person who pushes. */
  readonly say: (message: string) => void;
}

/** Run git by name, and give what it prints; undefined when it fails or does not start. */
export function gitOutput(args: readonly string[]): string | undefined {
  const result = spawnSync('git', [...args], { encoding: 'utf8' });
  return result.error === undefined && result.status === 0 ? result.stdout : undefined;
}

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
  const names = gitOutput(['remote']);
  if (names === undefined) {
    // No list means nothing can be treated as scopable — the safe direction:
    // the scan widens and says so, rather than building a glob that matches
    // nothing while reporting success.
    return [];
  }
  return listedLines(names).map((name) => ({ name, fetchUrl: readFetchUrl(name) }));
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
  return listedLines(gitOutput(['remote', 'get-url', name]) ?? '')[0];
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
 * Why the scan cannot read every commit of a range, or undefined when it can. git's
 * `--remerge-diff` shows what a merge of two parents changed, and nothing for a
 * merge of more.
 */
function unreadableMerges(range: string, git: PushScanHost['git']): string | undefined {
  const listing = git(['rev-list', '--min-parents=3', ...range.split(' ')]);
  if (listing === undefined) {
    return 'The secret scan did not run: git could not list the merges among the pushed commits.\n';
  }
  const merges = listedLines(listing).map((commit) => commit.slice(0, 9));
  return merges.length === 0
    ? undefined
    : `The secret scan cannot read a merge of three or more parents: ${merges.join(', ')}.\n` +
        'Nothing is pushed. Make the branch again without it: merge the branches one at a time.\n';
}

/**
 * Run `scanRange` over each computed range. Pure orchestration over an injected
 * host. A range that holds a merge of three or more parents is refused, not scanned.
 *
 * A scan that has lost its incremental range is announced through `say`
 * BEFORE the first range runs (R6) — after the walk, an operator has already
 * spent the minutes the warning exists to explain.
 *
 * @returns the process exit code: 0 when every range is clean, 1 otherwise.
 */
export function runPushSecretScan(args: PushSecretScanArgs, host: PushScanHost): number {
  const ranges = computePushScanRanges(args);
  const degraded = degradedScanWarning(ranges, args);
  if (degraded !== undefined) {
    host.say(degraded);
  }
  let allClean = true;
  for (const range of ranges) {
    const unreadable = unreadableMerges(range, host.git);
    if (unreadable !== undefined) {
      host.say(unreadable);
      allClean = false;
    } else if (!host.scanRange(range)) {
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
    '--ignore-gitleaks-allow',
    '--config=.gitleaks.toml',
    '--source',
    '.',
    `--log-opts=--remerge-diff --text --no-color ${range}`,
  ];
}
