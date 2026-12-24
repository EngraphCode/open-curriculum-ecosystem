import { describe, expect, it } from 'vitest';

import { findBlockedPattern } from './blocked-patterns.js';

const PRINTS_ENVIRONMENT = { pattern: 'whole <environment>', match: 'environment-print' } as const;

describe('a command that would print the whole environment', () => {
  it.each([
    'env',
    'cd apps && env; date',
    '/usr/bin/env',
    'env -0',
    'env -u HOME',
    'env GREETING=hello',
    'sudo env',
    'sudo -i env',
    'sudo -i env -0',
    'if true; then env; fi',
    'printenv',
    'printenv --null',
    'set',
    'export',
    'export -p',
    'declare -x',
    'declare -p',
    'declare',
    'typeset -x',
  ])('is found in %s', (command) => {
    expect(findBlockedPattern(command, [PRINTS_ENVIRONMENT])).toBe(PRINTS_ENVIRONMENT);
  });

  it('is found in any one way of reading a hash after a parenthesis', () => {
    expect(findBlockedPattern("ls (#a)'x\n'; env", [PRINTS_ENVIRONMENT])).toBe(PRINTS_ENVIRONMENT);
  });

  it.each([
    'env | sort',
    'env 2>&1 | sort | head -50',
    'env | cut -d= -f2',
    'env | cut -d= -f1,2',
    "env | sed 's/^/  /'",
    'env | tee names.txt',
    "env | tee names.txt | grep '^GREETING='",
    '(env) | sort',
    'printenv | less',
    'set | tail -5',
    'env > before.txt',
    'export -p >> before.txt',
    'env | grep -v ^GIT_',
    'env | grep -iv ^GIT_ | sort',
    'env | grep --invert-match ^GIT_',
    "env | grep ''",
    'env | grep .',
    'env | grep -e .',
    "env | egrep -i '.'",
    'env | rg -v ^GIT_',
  ])('is found in %s, which keeps the values', (command) => {
    expect(findBlockedPattern(command, [PRINTS_ENVIRONMENT])).toBe(PRINTS_ENVIRONMENT);
  });

  it.each([
    'echo "$(env)"',
    'bash -c env',
    "bash -c 'node -v; env'",
    'ssh host env',
    "ssh host 'printenv | sort'",
    'eval env',
    "node -e 'console.log(process.env)'",
    "node -e 'console.log(JSON.stringify(process.env, null, 2))'",
    'node -p process.env',
    'node -pe process.env',
    "node -p 'process.env;'",
    "node -p 'JSON.stringify(process.env)'",
    "node -p 'JSON.stringify(process.env, null, 2)'",
    "node -p 'Object.entries(process.env)'",
    "node -e 'console.log({ ...process.env })'",
    "node -e 'console.log(Object.entries(process.env))'",
    "python3 -c 'import os; print(os.environ.items())'",
    "python3 -c 'import os; print(os.environ.copy())'",
    "python3 -c 'import os, json; print(json.dumps(dict(os.environ)))'",
    'sudo bash -c env',
    'bash -o pipefail -c env',
    "python3 -c 'import os; print(os.environ)'",
    "python3 -c 'import os; print(dict(os.environ))'",
  ])('is found in %s, inside another command', (command) => {
    expect(findBlockedPattern(command, [PRINTS_ENVIRONMENT])).toBe(PRINTS_ENVIRONMENT);
  });

  it.each([
    'env | cut -d= -f1',
    "env | cut -d '=' -f 1 | sort",
    'env | sort | cut -d= -f1',
    "env | sed 's/=.*//'",
    "env | sed 's/=.*$//'",
    '(env) | cut -d= -f1',
    "env | sed 's/=.*/=<set>/'",
    "env | awk -F= '{print $1}'",
    'env | wc -l',
    "env | grep -c '^GREETING='",
    "env | grep '^GREETING='",
    "env | command grep '^GREETING='",
    'env | grep ^GIT_',
    'env | grep -i -e ^git_',
    'env | grep -c PATH',
    'env | grep -c .',
    'env | grep -vc ^GIT_',
    'env | grep -v ^GIT_ | cut -d= -f1',
    'env | grep ^GIT_ | grep -v EMAIL',
    "ssh host 'env' | cut -d= -f1",
    "bash -c 'env | cut -d= -f1'",
  ])('is not found in %s, which filters what it reads', (command) => {
    expect(findBlockedPattern(command, [PRINTS_ENVIRONMENT])).toBeNull();
  });

  it.each([
    'env GREETING=hello date',
    'env -u HOME node build.js',
    'sudo -i env FOO=1 cmd',
    'sudo env -i',
    'env -i',
    'env --help',
    'printenv GREETING',
    'set -e',
    'set -a; . ./settings.sh; set +a',
    'export GREETING=hello',
    'declare -x GREETING=hello',
    'declare -p GREETING',
    'declare -F',
    'command -v env',
    'cat env',
    'grep -rn env src',
    "git commit -m 'set'",
    "grep -nE 'set|env|export' src/a.ts",
    "grep -nE 'set|env|export' src/a.ts; bash check.sh",
    'node -p process.env.GREETING',
    "node -p 'Object.keys(process.env)'",
    "node -e 'run({ ...process.env, GREETING: 1 })'",
    "python3 -c 'import os; print(sorted(os.environ))'",
    "python3 -c 'import os; print(dict(os.environ).keys())'",
    "node -p 'Object.entries(process.env).length'",
    'grep -rn ssh src env',
    'grep -rn ssh src env -l',
    'mkdir -p src/ssh src/env src/set',
    'vitest run src/eval src/env',
    "bash -c 'echo $1' _ env",
    'case $1 in env) echo a;; esac',
    'names=(env set)',
    'python3 -c \'import os; print(os.environ["GREETING"])\'',
  ])('is not found in %s, which prints no more than it names', (command) => {
    expect(findBlockedPattern(command, [PRINTS_ENVIRONMENT])).toBeNull();
  });
});
