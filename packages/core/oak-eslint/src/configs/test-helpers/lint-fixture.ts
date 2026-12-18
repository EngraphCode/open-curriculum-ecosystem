/**
 * Lints an in-memory fixture under one of the package's configs, for the
 * tests that prove a config refuses a named pathogen. Shared by the strict
 * and recommended config tests.
 */
import { Linter } from '@typescript-eslint/utils/ts-eslint';
import type { TSESLint } from '@typescript-eslint/utils';

export const linter = new Linter({ configType: 'flat' });

/**
 * Type-information-requiring rules that the strict config inherits from
 * `tseslint.configs.strict` and the recommended config. Linting an
 * in-memory fixture cannot supply parser services without spawning a
 * TypeScript project, which the testing-strategy directive forbids in
 * unit tests (`testing-strategy.md` § No process spawning in in-process
 * tests). The override below disables only those typed rules so the
 * parser-free run still produces faithful coverage of the syntactic
 * rules under test.
 */
const TYPED_RULES_OFF = {
  '@typescript-eslint/no-misused-promises': 'off',
  '@typescript-eslint/no-floating-promises': 'off',
  '@typescript-eslint/no-unsafe-assignment': 'off',
  '@typescript-eslint/no-unsafe-return': 'off',
  '@typescript-eslint/no-deprecated': 'off',
  '@typescript-eslint/consistent-return': 'off',
  '@typescript-eslint/consistent-type-exports': 'off',
  'sonarjs/no-alphabetical-sort': 'off',
  'sonarjs/void-use': 'off',
  '@typescript-eslint/prefer-optional-chain': 'off',
  '@typescript-eslint/prefer-nullish-coalescing': 'off',
  '@typescript-eslint/no-base-to-string': 'off',
  '@typescript-eslint/no-redundant-type-constituents': 'off',
  'sonarjs/concise-regex': 'off',
  'sonarjs/prefer-regexp-exec': 'off',
  'sonarjs/no-redundant-optional': 'off',
  'sonarjs/no-selector-parameter': 'off',
  'sonarjs/regex-complexity': 'off',
  'sonarjs/no-misleading-array-reverse': 'off',
  '@typescript-eslint/no-unnecessary-condition': 'off',
  '@typescript-eslint/prefer-readonly': 'off',
  '@typescript-eslint/strict-boolean-expressions': 'off',
  '@typescript-eslint/switch-exhaustiveness-check': 'off',
  '@typescript-eslint/no-implied-eval': 'off',
  '@typescript-eslint/promise-function-async': 'off',
} as const;

/**
 * The rules that read a file other than the one linted: each import-x rule that
 * resolves a specifier, reads a module's exports or finds a package manifest
 * (by what each imports from the plugin's core, eslint-plugin-import-x 4.19),
 * and `sonarjs/prefer-specific-assertions`, which looks for the test framework
 * beside the file. An import-x rule that reads only the text, such as
 * `import-x/no-namespace`, stays on.
 */
const READS_THE_DISK: ReadonlySet<string> = new Set([
  'import-x/avoid-importing-barrel-files',
  'import-x/default',
  'import-x/export',
  'import-x/extensions',
  'import-x/named',
  'import-x/namespace',
  'import-x/no-cycle',
  'import-x/no-deprecated',
  'import-x/no-duplicates',
  'import-x/no-extraneous-dependencies',
  'import-x/no-import-module-exports',
  'import-x/no-internal-modules',
  'import-x/no-named-as-default',
  'import-x/no-named-as-default-member',
  'import-x/no-relative-packages',
  'import-x/no-relative-parent-imports',
  'import-x/no-rename-default',
  'import-x/no-restricted-paths',
  'import-x/no-self-import',
  'import-x/no-self-package-import',
  'import-x/no-unresolved',
  'import-x/no-unused-modules',
  'import-x/no-useless-path-segments',
  'sonarjs/prefer-specific-assertions',
]);

/**
 * Turns off the rules of a config that read files on the disk, where a
 * fixture's path is not. So a fixture that passes says nothing of these rules.
 *
 * @param base - The config under test.
 * @returns A block that turns each such rule of it off.
 */
export function diskRulesOff(base: TSESLint.FlatConfig.ConfigArray): TSESLint.FlatConfig.Config {
  const names = base
    .flatMap((block) => Object.keys(block.rules ?? {}))
    .filter((name) => READS_THE_DISK.has(name));
  return { rules: Object.fromEntries(names.map((name) => [name, 'off'])) };
}

export const TYPED_RULES_OVERRIDE: TSESLint.FlatConfig.Config = {
  rules: TYPED_RULES_OFF,
};

export interface LintResult {
  readonly ruleIds: readonly string[];
  readonly messages: readonly TSESLint.Linter.LintMessage[];
}

export function lintFixture(
  base: TSESLint.FlatConfig.ConfigArray,
  code: string,
  filename: string,
): LintResult {
  const config: TSESLint.FlatConfig.ConfigArray = [
    ...base,
    TYPED_RULES_OVERRIDE,
    diskRulesOff(base),
  ];
  const messages = linter.verify(code, config, {
    filename,
  });

  const ruleIds = messages
    .map((message) => message.ruleId)
    .filter((value): value is string => value !== null && value !== undefined);

  return { ruleIds, messages };
}
