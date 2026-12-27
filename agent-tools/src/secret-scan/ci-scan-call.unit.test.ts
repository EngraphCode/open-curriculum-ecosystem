import { describe, expect, it } from 'vitest';

import { ciScanCall, holdsCiScanCall } from './ci-scan-call.js';

describe('holdsCiScanCall', () => {
  const script = `#!/usr/bin/env sh\nset -eu\n${ciScanCall()} 2> "$log" || status=$?\n`;

  it('accepts a script that calls gitleaks as the push hook does', () => {
    expect(holdsCiScanCall(script)).toBe(true);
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
    ['calls gitleaks a second time', `${script}"$gitleaks" detect\n`],
  ])('refuses a script that %s', (_difference, changed) => {
    expect(changed).not.toBe(script);
    expect(holdsCiScanCall(changed)).toBe(false);
  });
});
