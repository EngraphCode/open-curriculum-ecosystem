import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';
import { typeSafeEntries } from '@oaknational/type-helpers';
import { ESLint } from 'eslint';

/**
 * The work of `foundations-eslint-config.smoke.ts`, run by it in a child Node
 * that strips the types itself, without the tsx loader: under that loader a
 * plugin of the configuration, eslint-plugin-unicorn, fails its own assertion
 * on the shape of its rules (seen with eslint-plugin-unicorn 80.0.0).
 *
 * It builds the configuration with the real `createFoundationsWorkspaceConfig`
 * over packages written to a folder outside the repository, and lints them
 * through ESLint's API with the rules that read the disk at work. Each planted
 * case is refused by exactly the rules named for it, and each lawful case
 * passes. A folder the list of layers does not name, a list that is not JSON,
 * a list that names no layer, and no list at all each fail the load with a
 * message that names the list, and for the list, its cure. It exits 1 with what
 * was misread, or 0.
 */
const requireHere = createRequire(import.meta.url);

function fail(message: string): never {
  process.stderr.write(`foundations-eslint-config child: ${message}\n`);
  process.exit(1);
}

/** The folder of an installed package, as this workspace resolves it. */
function packageFolder(name: string): string {
  return path.dirname(requireHere.resolve(`${name}/package.json`));
}

const TSCONFIG = JSON.stringify({
  compilerOptions: {
    strict: true,
    target: 'ES2023',
    module: 'ESNext',
    moduleResolution: 'Bundler',
    types: [],
    noEmit: true,
    skipLibCheck: true,
  },
  include: ['**/*.ts'],
});

/** The configuration file of every workspace of the foundations, word for word. */
const ESLINT_CONFIG =
  "import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';\n\n" +
  'export default createFoundationsWorkspaceConfig({ dir: import.meta.dirname });\n';

/** A package of the foundations: its manifest, its compiler settings and its files. */
function writePackage(root: string, folder: string, files: Readonly<Record<string, string>>): void {
  const dir = path.join(root, 'packages/foundations', folder);
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    path.join(dir, 'package.json'),
    JSON.stringify({
      name: `@oaknational/foundations-${folder}`,
      private: true,
      type: 'module',
      devDependencies: { vitest: '*' },
    }),
  );
  writeFileSync(path.join(dir, 'tsconfig.json'), TSCONFIG);
  writeFileSync(path.join(dir, 'eslint.config.ts'), ESLINT_CONFIG);
  for (const [file, text] of typeSafeEntries(files)) {
    mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    writeFileSync(path.join(dir, file), text);
  }
}

/** A file that imports a package the manifest lists for development only. */
const CHECK =
  "import { expect } from 'vitest';\n\n" +
  'export function check(value: number): void {\n  expect(value).toBe(1);\n}\n';

const PARTS = {
  'built-in/index.ts': "import 'fs';\n",
  'dev-only/index.ts': CHECK,
  'unlisted-type/index.ts': "import type { ZodType } from 'zod';\n\nexport type Shape = ZodType;\n",
  'typed/index.ts':
    'export function has(size: number | null): number {\n  return size ? 1 : 0;\n}\n',
  'lawful/index.ts': 'export function next(size: number): number {\n  return size + 1;\n}\n',
  'lawful/index.unit.test.ts':
    "import { expect, it } from 'vitest';\n\nimport { next } from './index.js';\n\n" +
    "it('counts on', () => {\n  expect(next(1)).toBe(2);\n});\n",
  'vitest.config.ts':
    "import { defineConfig } from 'vitest/config';\n\nexport default defineConfig({});\n",
};

const PROOFS = {
  'timing/run.ts': CHECK,
};

/** What each file is refused by, every rule that reports on it, in order. */
const EXPECTED: readonly (readonly [string, string, readonly string[]])[] = [
  ['parts', 'built-in/index.ts', ['no-restricted-imports', 'unicorn/prefer-node-protocol']],
  ['parts', 'dev-only/index.ts', ['import-x/no-extraneous-dependencies']],
  ['parts', 'unlisted-type/index.ts', ['import-x/no-extraneous-dependencies']],
  ['parts', 'typed/index.ts', ['@typescript-eslint/strict-boolean-expressions']],
  ['parts', 'lawful/index.ts', []],
  ['parts', 'lawful/index.unit.test.ts', []],
  ['parts', 'vitest.config.ts', []],
  ['proofs', 'timing/run.ts', []],
];

/**
 * The rules that report on one file, linted under its package's whole configuration.
 *
 * This process lints each file twice, once from its package and once from the
 * root. Where `CI` is set, typescript-eslint infers a single run, counts every
 * parse of a file, and parses a file it has seen before as an ESLint fix pass:
 * from a program with no compiler settings, whose type checker the rules read
 * (in TypeScript 6.0.3 it throws on `expect(value).toBe(1)` under
 * `@typescript-eslint/no-floating-promises`). So the inference is turned off
 * here, and each lint reads its package's own program, as a lint run does.
 */
async function rulesOn(
  root: string,
  [folder, file]: readonly [string, string],
  cwd: string,
): Promise<readonly string[]> {
  const dir = path.join(root, 'packages/foundations', folder);
  const eslint = new ESLint({
    cwd,
    overrideConfig: {
      languageOptions: { parserOptions: { disallowAutomaticSingleRunInference: true } },
    },
  });
  const [result] = await eslint.lintFiles([path.join(dir, file)]);
  return (result?.messages ?? []).map((message) => message.ruleId ?? `fatal: ${message.message}`);
}

/** The message the configuration fails to load with, or that it loaded. */
function loadOf(root: string, folder: string): string {
  try {
    createFoundationsWorkspaceConfig({ dir: path.join(root, 'packages/foundations', folder) });
    return 'loaded';
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

const LIST = 'packages/foundations/layers.json';
const LOADS = [
  {
    list: '["parts", "steps"]',
    folder: 'other',
    says: 'is no package of the Capability Foundations',
  },
  { list: '["parts",]', folder: 'parts', says: `${LIST} is not JSON` },
  { list: '[]', folder: 'parts', says: `${LIST} cannot be read` },
  { list: undefined, folder: 'parts', says: `${LIST} cannot be read: there is no such file` },
] as const;

const misread: string[] = [];
const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'oak-foundations-eslint-')));
try {
  mkdirSync(path.join(root, 'node_modules'), { recursive: true });
  symlinkSync(packageFolder('vitest'), path.join(root, 'node_modules/vitest'));
  symlinkSync(packageFolder('zod'), path.join(root, 'node_modules/zod'));
  mkdirSync(path.join(root, 'node_modules/@oaknational'));
  symlinkSync(
    // Its exports hold no package.json: its entry is dist/index.js.
    path.dirname(
      path.dirname(fileURLToPath(import.meta.resolve('@oaknational/eslint-plugin-standards'))),
    ),
    path.join(root, 'node_modules/@oaknational/eslint-plugin-standards'),
  );
  writePackage(root, 'parts', PARTS);
  writePackage(root, 'proofs', PROOFS);
  writeFileSync(path.join(root, LIST), '["parts", "steps"]');
  // Each from its package, as its script runs; and each from the root, as an editor may.
  const runs = EXPECTED.flatMap(([folder, file, expected]) =>
    [path.join(root, 'packages/foundations', folder), root].map((cwd) => ({
      at: [folder, file] as const,
      expected,
      cwd,
    })),
  );
  for (const { at, expected, cwd } of runs) {
    const found = await rulesOn(root, at, cwd);
    if (JSON.stringify(found) !== JSON.stringify(expected)) {
      misread.push(
        `${at.join('/')} from ${path.relative(root, cwd) || 'the root'}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(found)}`,
      );
    }
  }
  for (const { list, folder, says } of LOADS) {
    const listFile = path.join(root, LIST);
    rmSync(listFile, { force: true });
    if (list !== undefined) {
      writeFileSync(listFile, list);
    }
    const message = loadOf(root, folder);
    if (!message.includes(says) || (folder === 'parts' && !message.includes('Correct it'))) {
      misread.push(
        `the list ${String(list)}, folder ${folder}: expected "${says}", got "${message}"`,
      );
    }
  }
} finally {
  rmSync(root, { recursive: true, force: true });
}

if (misread.length > 0) {
  fail(`${String(misread.length)} case(s) misread:\n${misread.join('\n')}`);
}
process.stdout.write(
  `foundations-eslint-config child OK: ${String(EXPECTED.length)} files linted as planted from their package and from the root, ${String(LOADS.length)} loads refused with the list named\n`,
);
