import { noFakeClockInTestsRule } from './no-fake-clock-in-tests.js';
import { ruleTester } from '../test-support/rule-tester.js';

const TEST_FILE = 'packages/example/src/loader.unit.test.ts';

const REFUSED = [
  // As a global, by a dot, in brackets and taken by name.
  'vi.useFakeTimers();',
  'vi.setSystemTime(0);',
  "vi['useFakeTimers']();",
  "vi['setSystemTime'](0);",
  'vitest.useFakeTimers();',
  'vitest.setSystemTime(0);',
  'const fake = vi.useFakeTimers;',
  'const { useFakeTimers } = vi;',
  'const { setSystemTime: at } = vitest;',
  "const { 'useFakeTimers': fake } = vi;",
  // As an import of the package, by its own name or another.
  "import { vi } from 'vitest';\nvi.useFakeTimers();",
  "import { vitest } from 'vitest';\nvitest.setSystemTime(0);",
  "import { vi as v } from 'vitest';\nv.useFakeTimers();",
  "import { vitest as v } from 'vitest';\nconst { setSystemTime } = v;",
];

const LET_THROUGH = [
  // The rest of `vi`.
  "import { vi } from 'vitest';\nvi.fn();",
  "import { vi } from 'vitest';\nvi.spyOn(clock, 'now');",
  'vi.useRealTimers();',
  'const { fn, useRealTimers } = vi;',
  // The same name on another object, or on a `vi` of the file's own.
  'clock.useFakeTimers();',
  'clock.setSystemTime(0);',
  'const { useFakeTimers } = clock;',
  'const vi = makeClock();\nvi.useFakeTimers();',
  'function run(vi) { vi.setSystemTime(0); }',
  "import { vi } from './clock.js';\nvi.useFakeTimers();",
  // A variable as the key names nothing.
  'vi[useFakeTimers]();',
  // A clock passed in, and real dates.
  "const now = () => new Date('2026-01-01T00:00:00Z');\nrun({ now });",
];

const errors = [{ messageId: 'replacesTheClock' as const }];

ruleTester.run('no-fake-clock-in-tests', noFakeClockInTestsRule, {
  valid: [
    ...LET_THROUGH.map((code) => ({ filename: TEST_FILE, code })),
    { filename: 'packages/example/src/loader.ts', code: 'vi.useFakeTimers();' },
  ],
  invalid: [
    ...REFUSED.map((code) => ({ filename: TEST_FILE, code, errors })),
    { filename: 'packages/example/vitest.setup.ts', code: 'vi.useFakeTimers();', errors },
  ],
});
