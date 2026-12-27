/**
 * What CI's script (`scan-new-commits.sh`) has to read from its call of gitleaks to
 * its end: the call of the push's scan, option for option and git setting for git
 * setting, and the lines that judge the result. The CI job installs nothing before
 * it scans, so it cannot run the push's command itself.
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

/** The lines that judge the result: they pass only a clean, whole and readable log. */
const JUDGEMENT = String.raw` 2> "$log" > /dev/null || status=$?
report='^[^[:space:]]+ [^[:space:]]*((INF|WRN|ERR|FTL)\b|DBG[^[:space:]]* [^[:space:]]*command aborted)'
error='^[^[:space:]]+ [^[:space:]]*(ERR\b|DBG[^[:space:]]* [^[:space:]]*command aborted)'
scanned='^[^[:space:]]+ [^[:space:]]*INF\b.*[0-9]+ commits scanned'
grep -aE "$report" "$log" || true
[ "$status" -eq 0 ] ||
  refuse 'The secret scan found a secret, or did not run: the lines above say which.'
found=0
grep -qaE "$error" "$log" || found=$?
[ "$found" -eq 1 ] ||
  refuse 'The secret scan met an error, so it did not read every commit.'
grep -qaE "$scanned" "$log" ||
  refuse 'The secret scan does not say how many commits it read, so it did not finish.'
`;

/** The lines from the call of gitleaks to the end of the script. */
export function ciScanEnding(): string {
  const options = pushedRangeArgs('$range').map((word) =>
    /[ $]/u.test(word) ? `"${word}"` : word,
  );
  return ['env', ...environmentWords(), '"$gitleaks"', ...options].join(' \\\n  ') + JUDGEMENT;
}

/** Whether the script ends with those lines, and calls gitleaks nowhere else. */
export function holdsCiScanEnding(script: string): boolean {
  return script.endsWith(`\n${ciScanEnding()}`) && script.split('"$gitleaks"').length === 2;
}
