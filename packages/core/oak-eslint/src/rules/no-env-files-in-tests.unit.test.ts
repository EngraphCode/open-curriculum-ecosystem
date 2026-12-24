import { noEnvFilesInTestsRule } from './no-env-files-in-tests.js';
import { ruleTester } from '../test-support/rule-tester.js';

const TEST_FILE = 'packages/example/src/loader.unit.test.ts';
const PRODUCT_FILE = 'packages/example/src/loader.ts';

/** One file of each other shape the rule reads. */
const FILES_THE_RULE_READS = [
  'packages/example/src/view.test.tsx',
  'packages/example/src/loader.spec.ts',
  'packages/example/tests/support.ts',
  'packages/example/src/test-helpers/config.ts',
  'packages/example/src/test-helpers.ts',
  'packages/example/code-generation/test-fakes.ts',
  'packages/example/src/__tests__/support.ts',
  'packages/example/operations/audit.test-support.ts',
  'packages/example/smoke-tests/run.ts',
  'packages/example/e2e-tests/helpers/server.ts',
  'packages/example/src/test.setup.ts',
  'packages/example/vitest.setup.ts',
  'packages/example/src/seat-fixtures.ts',
  '/checkout/.claude/worktrees/lane/packages/example/src/loader.test.ts',
];

/** Files the rule leaves alone: product code, and the root that hands settings to a check. */
const FILES_THE_RULE_LEAVES = [
  PRODUCT_FILE,
  'packages/example/vitest.smoke.config.ts',
  'packages/example/smoke-test-env.ts',
  'packages/example/evaluation/experiments/current/comparison.experiment.ts',
  'apps/oak-curriculum-mcp-streamable-http/src/app/oauth-and-caching-setup.ts',
  'apps/oak-curriculum-mcp-streamable-http/src/test-error/test-error-route.ts',
];

const REFUSED = [
  // dotenv, in each form that loads it.
  "import { config } from 'dotenv';\nconfig();",
  "import dotenv from 'dotenv';\ndotenv.config();",
  "import * as dotenv from 'dotenv';\ndotenv.config();",
  "import 'dotenv/config';",
  "export { config } from 'dotenv';",
  "export * from 'dotenv';",
  "const { config } = await import('dotenv');",
  "const { config } = require('dotenv');",
  // resolveEnv, by its name, by another name, and with its whole package.
  "import { resolveEnv } from '@oaknational/env-resolution';\nresolveEnv();",
  "import { resolveEnv as read } from '@oaknational/env-resolution';\nread();",
  "import { findRepoRoot, resolveEnv } from '@oaknational/env-resolution';",
  "import * as resolution from '@oaknational/env-resolution';",
  "export { resolveEnv } from '@oaknational/env-resolution';",
  "export * from '@oaknational/env-resolution';",
  "const { resolveEnv } = await import('@oaknational/env-resolution');",
  "const { resolveEnv } = require('@oaknational/env-resolution');",
  // Node's own reader, by a dot, in brackets, through the global object, and taken by name.
  'process.loadEnvFile();',
  "process.loadEnvFile('.env.local');",
  "process['loadEnvFile']();",
  'globalThis.process.loadEnvFile();',
  'const read = process.loadEnvFile;',
  'const { loadEnvFile } = process;',
  'const { loadEnvFile: read } = process;',
  "const { 'loadEnvFile': read } = process;",
  "import { loadEnvFile } from 'node:process';\nloadEnvFile();",
  "import { loadEnvFile as read } from 'process';\nread();",
  // An application's runtime-config module.
  "import { loadRuntimeConfig } from './runtime-config.js';",
  "import { loadRuntimeConfig } from '../../src/runtime-config';",
  "import { type RuntimeConfig, loadRuntimeConfig } from '../runtime-config.js';",
  "import { load } from '@oaknational/x/runtime-config';",
  "import { load } from '../runtime-config/index.js';",
  "export { loadRuntimeConfig } from '../runtime-config.js';",
  "const { loadRuntimeConfig } = await import('./runtime-config.js');",
];

const LET_THROUGH = [
  // Types alone, which are gone when the test runs.
  "import type { RuntimeConfig } from './runtime-config.js';",
  "import { type RuntimeConfig } from './runtime-config.js';",
  "export type { RuntimeConfig } from './runtime-config.js';",
  "export { type RuntimeConfig } from './runtime-config.js';",
  "export type * from './runtime-config.js';",
  "import type { DotenvParseOutput } from 'dotenv';",
  "import type { EnvResolutionError, resolveEnv } from '@oaknational/env-resolution';",
  // Another export of the same package.
  "import { findRepoRoot } from '@oaknational/env-resolution';",
  "export { findRepoRoot } from '@oaknational/env-resolution';",
  // The loader itself under test, by a relative path, over a made-up file tree.
  "import { resolveEnv } from '../src/resolve-env.js';\nresolveEnv({ fileSystem: tree });",
  // A module whose name only begins alike.
  "import { build } from './runtime-config-support.js';",
  "import { expand } from 'dotenv-expand';",
  // An `.env` file named in text alone.
  "const files = ['.env', '.env.local'];",
  // The process, and other members of it.
  "import process from 'node:process';\nprocess.stdout.write('done');",
  "import { stdout } from 'node:process';",
  'const { stdout } = process;',
  // A name of the same spelling on something else.
  'reader.loadEnvFile();',
  'const { loadEnvFile } = reader;',
  // Values passed as literals.
  "const env = { SENTRY_MODE: 'off' };",
];

const errors = [{ messageId: 'readsEnvFiles' as const }];

ruleTester.run('no-env-files-in-tests', noEnvFilesInTestsRule, {
  valid: [
    ...LET_THROUGH.map((code) => ({ filename: TEST_FILE, code })),
    ...FILES_THE_RULE_LEAVES.map((filename) => ({
      filename,
      code: "import 'dotenv/config';\nprocess.loadEnvFile();",
    })),
  ],
  invalid: [
    ...REFUSED.map((code) => ({ filename: TEST_FILE, code, errors })),
    ...FILES_THE_RULE_READS.map((filename) => ({
      filename,
      code: "import 'dotenv/config';",
      errors,
    })),
  ],
});
