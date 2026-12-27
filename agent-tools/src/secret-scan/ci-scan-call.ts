/**
 * The one call of gitleaks that CI's script (`scan-new-commits.sh`) has to hold:
 * that of the push's scan, option for option and git setting for git setting. CI
 * scans before it installs anything, so it cannot run the push's command itself.
 */
import path from 'node:path';

import { typeSafeEntries } from '@oaknational/type-helpers';

import { EVERY_FILE_AS_TEXT, scannerEnvironment } from './gitleaks-run.js';
import { pushedRangeArgs } from './run-push-secret-scan.js';

/** The value as the script writes it: the attributes file lies beside the script. */
function inScript(value: string): string {
  return value === EVERY_FILE_AS_TEXT ? `"$here/${path.basename(value)}"` : value;
}

/** The settings of the scan's environment as arguments of `env`. */
function environmentWords(): string[] {
  return typeSafeEntries(scannerEnvironment({})).map(([name, value]) =>
    value === undefined ? `-u ${name}` : `${name}=${inScript(value)}`,
  );
}

/** The lines of the call, as they stand in the script. */
export function ciScanCall(): string {
  const options = pushedRangeArgs('$range').map((word) =>
    /[ $]/u.test(word) ? `"${word}"` : word,
  );
  return ['env', ...environmentWords(), '"$gitleaks"', ...options].join(' \\\n  ');
}

/** Whether the script makes that call, with nothing added to it, and no other call of gitleaks. */
export function holdsCiScanCall(script: string): boolean {
  const [, after, ...further] = script.split(`\n${ciScanCall()}`);
  return (
    after !== undefined &&
    further.length === 0 &&
    after.startsWith(' 2> "$log"') &&
    script.split('"$gitleaks"').length === 2
  );
}
