import { describe, expect, it } from 'vitest';

import { gitleaksRunPasses, printableLog, scannerEnvironment } from './gitleaks-run.js';

describe('scannerEnvironment', () => {
  it("takes git's settings from one place", () => {
    const environment = scannerEnvironment({
      GIT_CONFIG_PARAMETERS: "'a.setting'='1'",
      GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: 'a.setting',
      GIT_CONFIG_VALUE_0: '1',
    });

    expect(environment).toEqual({
      GIT_CONFIG_COUNT: '2',
      GIT_CONFIG_KEY_0: 'diff.renameLimit',
      GIT_CONFIG_VALUE_0: '3000',
      GIT_CONFIG_KEY_1: 'color.diff',
      GIT_CONFIG_VALUE_1: 'never',
    });
  });

  it('keeps the index that git names, and the rest of the environment', () => {
    expect(
      scannerEnvironment({ GIT_INDEX_FILE: '.git/next-index.lock', HOME: 'home' }),
    ).toMatchObject({ GIT_INDEX_FILE: '.git/next-index.lock', HOME: 'home' });
  });
});

describe('gitleaksRunPasses', () => {
  const NO_LEAKS = '7:24PM INF 0 commits scanned.\n7:24PM INF no leaks found\n';

  it('passes a range with nothing new in it', () => {
    expect(gitleaksRunPasses(0, NO_LEAKS)).toBe(true);
  });

  it('passes a run whose log only names a file after the words of an error', () => {
    const named = '7:24PM DBG skipping fragment path="DBG command aborted ERR.md"\n';
    expect(gitleaksRunPasses(0, `${named}${NO_LEAKS}`)).toBe(true);
  });

  it('refuses a run that reports a leak', () => {
    expect(gitleaksRunPasses(1, '7:24PM WRN leaks found: 1\n')).toBe(false);
  });

  it.each([
    ['plain', '7:24PM ERR [git] fatal: unable to read a tree\n'],
    ['coloured', '\u001B[90m7:24PM\u001B[0m \u001B[31mERR\u001B[0m [git] fatal\n'],
    ['git stopped early', '7:24PM DBG command aborted error="signal: killed" cmd="git log"\n'],
    [
      'git stopped early, coloured',
      '\u001B[90m7:24PM\u001B[0m \u001B[33mDBG\u001B[0m \u001B[1mcommand aborted\u001B[0m error="exit status 3"\n',
    ],
  ])('refuses a run that logs an error and exits 0 (%s)', (_form, error) => {
    expect(gitleaksRunPasses(0, `${error}${NO_LEAKS}`)).toBe(false);
  });
});

describe('printableLog', () => {
  it('keeps the lines that report on the run and drops what debug level decoded from the files', () => {
    const kept = [
      '7:24PM WRN leaks found: 1',
      '\u001B[90m7:24PM\u001B[0m \u001B[32mINF\u001B[0m \u001B[1m3 commits scanned.\u001B[0m',
      '7:24PM ERR [git] fatal: unable to read a tree',
      '7:24PM DBG command aborted error="signal: killed"',
    ];
    const decoded =
      '7:24PM DBG segment found: original=[0,9] pos=[0,9]: "ZGVjb2RlZA==" -> "decoded"';

    expect(printableLog([decoded, ...kept, decoded, ''].join('\n'))).toBe(`${kept.join('\n')}\n`);
  });
});
