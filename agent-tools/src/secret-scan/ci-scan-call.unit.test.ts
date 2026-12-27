import { describe, expect, it } from 'vitest';

import { ciScanEnding, holdsCiScanEnding } from './ci-scan-call.js';

describe('holdsCiScanEnding', () => {
  const script = `#!/usr/bin/env sh\nset -eu\nstatus=0\n${ciScanEnding()}`;

  it('accepts a script that calls gitleaks as the push hook does, and judges the result', () => {
    expect(holdsCiScanEnding(script)).toBe(true);
  });

  it.each([
    ['leaves out an option', script.replace(/\n +--ignore-gitleaks-allow \\/u, '')],
    [
      'adds an option',
      script.replace('  detect \\\n', '  detect \\\n  --max-target-megabytes=1 \\\n'),
    ],
    ['reads no merge', script.replace('--remerge-diff ', '')],
    ['leaves out a git setting', script.replace(/\n +GIT_ATTR_SOURCE=\S+ \\/u, '')],
    ['adds an option at the end', script.replace(' 2> "$log"', ' --exit-code=0 2> "$log"')],
    ['calls gitleaks a second time', script.replace('status=0', '"$gitleaks" version\nstatus=0')],
    ['passes over the exit code', script.replace('|| status=$?', '|| true')],
    ['does not judge the exit code', script.replace('"$status" -eq 0', '"$status" -ge 0')],
    ['does not look for errors', script.replace('|| found=$?', '|| found=1')],
    ['takes a grep that failed for a pass', script.replace('"$found" -eq 1', '"$found" -ne 0')],
    ['does something afterwards', `${script}exit 0\n`],
  ])('refuses a script that %s', (_difference, changed) => {
    expect(changed).not.toBe(script);
    expect(holdsCiScanEnding(changed)).toBe(false);
  });
});
