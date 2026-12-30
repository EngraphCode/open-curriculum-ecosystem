import type { TSESLint } from '@typescript-eslint/utils';

import { foundationsElementAddressRule } from './rules/foundations-element-address.js';
import { foundationsInterfaceNamesRule } from './rules/foundations-interface-names.js';
import { foundationsNoAccessorRule } from './rules/foundations-no-accessor.js';
import { foundationsNoAsyncRule } from './rules/foundations-no-async.js';
import { foundationsNoDeclareRule } from './rules/foundations-no-declare.js';
import { foundationsNoGateExemptionRule } from './rules/foundations-no-gate-exemption.js';
import { foundationsProofEntryRule } from './rules/foundations-proof-entry.js';
import { noAgentSubstrateAccessRule } from './rules/no-agent-substrate-access.js';
import { noConditionalTestsRule } from './rules/no-conditional-tests.js';
import { noDynamicImportRule } from './rules/no-dynamic-import.js';
import { noEnvFilesInTestsRule } from './rules/no-env-files-in-tests.js';
import { noEslintDisableRule } from './rules/no-eslint-disable.js';
import { noExportTrivialTypeAliasesRule } from './rules/no-export-trivial-type-aliases.js';
import { noPostHogVendorImportsRule } from './rules/no-posthog-vendor-imports.js';
import { noRealIoInTestsRule } from './rules/no-real-io-in-tests.js';
import { noShellFormProcessLaunchRule } from './rules/no-shell-form-process-launch.js';
import { noVercelFunctionsImportsRule } from './rules/no-vercel-functions-imports.js';
import { noSystemTimeWithoutFakeTimersRule } from './rules/no-system-time-without-fake-timers.js';
import { noThrowStatementRule } from './rules/no-throw-statement.js';
import { requireObservabilityEmissionRule } from './rules/require-observability-emission.js';

export const oakRuleModules = {
  'foundations-element-address': foundationsElementAddressRule,
  'foundations-interface-names': foundationsInterfaceNamesRule,
  'foundations-no-accessor': foundationsNoAccessorRule,
  'foundations-no-async': foundationsNoAsyncRule,
  'foundations-no-declare': foundationsNoDeclareRule,
  'foundations-no-gate-exemption': foundationsNoGateExemptionRule,
  'foundations-proof-entry': foundationsProofEntryRule,
  'no-agent-substrate-access': noAgentSubstrateAccessRule,
  'no-conditional-tests': noConditionalTestsRule,
  'no-dynamic-import': noDynamicImportRule,
  'no-env-files-in-tests': noEnvFilesInTestsRule,
  'no-eslint-disable': noEslintDisableRule,
  'no-export-trivial-type-aliases': noExportTrivialTypeAliasesRule,
  'no-posthog-vendor-imports': noPostHogVendorImportsRule,
  'no-real-io-in-tests': noRealIoInTestsRule,
  'no-shell-form-process-launch': noShellFormProcessLaunchRule,
  'no-vercel-functions-imports': noVercelFunctionsImportsRule,
  'no-system-time-without-fake-timers': noSystemTimeWithoutFakeTimersRule,
  'no-throw-statement': noThrowStatementRule,
  'require-observability-emission': requireObservabilityEmissionRule,
} satisfies NonNullable<TSESLint.FlatConfig.Plugin['rules']>;

export const oakPlugin = {
  rules: oakRuleModules,
} satisfies TSESLint.FlatConfig.Plugin;
