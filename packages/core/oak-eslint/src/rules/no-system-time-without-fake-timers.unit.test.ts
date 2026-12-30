import { noSystemTimeWithoutFakeTimersRule } from './no-system-time-without-fake-timers.js';
import { ruleTester } from '../test-support/rule-tester.js';

const TEST_FILE = 'packages/example/src/loader.unit.test.ts';

const REFUSED = [
  // As a global, by a dot, in brackets and taken by name.
  'vi.setSystemTime(0);',
  "vi['setSystemTime'](0);",
  'vitest.setSystemTime(0);',
  'const at = vi.setSystemTime;',
  'const { setSystemTime: at } = vitest;',
  "const { 'setSystemTime': at } = vi;",
  // As an import of the package, by its own name or another.
  "import { vi } from 'vitest';\nvi.setSystemTime(0);",
  "import { vitest } from 'vitest';\nvitest.setSystemTime(0);",
  "import { vi as v } from 'vitest';\nv.setSystemTime(0);",
  "import { vitest as v } from 'vitest';\nconst { setSystemTime } = v;",
  // The fake timers are named, and never called.
  'const fake = vi.useFakeTimers;\nvi.setSystemTime(0);',
  'const { useFakeTimers } = vi;\nvi.setSystemTime(0);',
  // What is called is not Vitest's fake timers.
  'vi.useRealTimers();\nvi.setSystemTime(0);',
  'clock.useFakeTimers();\nvi.setSystemTime(0);',
  'vi[useFakeTimers]();\nvi.setSystemTime(0);',
  'function run(useFakeTimers) { useFakeTimers(); }\nconst { useFakeTimers } = vi;\nvi.setSystemTime(0);',
];

const LET_THROUGH = [
  // The file calls the fake timers, in any of the same forms and at any place.
  'vi.useFakeTimers();\nvi.setSystemTime(0);',
  'beforeEach(() => { vi.useFakeTimers(); });\nit("x", () => { vi.setSystemTime(0); });',
  'it("x", () => { vi.setSystemTime(0); });\nbeforeEach(() => { vi.useFakeTimers({ now: 0 }); });',
  "vi['useFakeTimers']();\nvi['setSystemTime'](0);",
  'vitest.useFakeTimers();\nvi.setSystemTime(0);',
  "import { vi as v } from 'vitest';\nv.useFakeTimers();\nv.setSystemTime(0);",
  'const { useFakeTimers, setSystemTime } = vi;\nuseFakeTimers();\nsetSystemTime(0);',
  'const { useFakeTimers: fake } = vi;\nbeforeEach(() => { fake(); });\nvi.setSystemTime(0);',
  'const fake = vi.useFakeTimers;\nfake();\nvi.setSystemTime(0);',
  // Fake timers alone, and the rest of `vi`.
  'vi.useFakeTimers();',
  "import { vi } from 'vitest';\nvi.fn();",
  // The same name on another object, or on a `vi` of the file's own.
  'clock.setSystemTime(0);',
  'const { setSystemTime } = clock;',
  'const vi = makeClock();\nvi.setSystemTime(0);',
  'function run(vi) { vi.setSystemTime(0); }',
  "import { vi } from './clock.js';\nvi.setSystemTime(0);",
  // A variable as the key names nothing.
  'vi[setSystemTime](0);',
  // A time passed in.
  "const now = () => new Date('2026-01-01T00:00:00Z');\nrun({ now });",
];

const errors = [{ messageId: 'setsTheTimeAlone' as const }];

ruleTester.run('no-system-time-without-fake-timers', noSystemTimeWithoutFakeTimersRule, {
  valid: [
    ...LET_THROUGH.map((code) => ({ filename: TEST_FILE, code })),
    { filename: 'packages/example/src/loader.ts', code: 'vi.setSystemTime(0);' },
  ],
  invalid: [
    ...REFUSED.map((code) => ({ filename: TEST_FILE, code, errors })),
    { filename: 'packages/example/vitest.setup.ts', code: 'vi.setSystemTime(0);', errors },
    {
      filename: TEST_FILE,
      code: 'vi.setSystemTime(0);\nvi.setSystemTime(1);',
      errors: [...errors, ...errors],
    },
  ],
});
