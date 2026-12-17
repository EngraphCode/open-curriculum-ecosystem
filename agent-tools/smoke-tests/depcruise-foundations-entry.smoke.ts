import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  cruiseFixture,
  makeDepcruiseFixture,
  topLayerFolder,
  type FixtureViolation,
} from '../tests/test-helpers/depcruise-fixture.js';

import {
  BY_NAME,
  casesFor,
  ENTRY,
  INNER,
  INNER_NAME,
  OUTER,
  type Form,
} from './depcruise-foundations-entry-cases.js';

/**
 * Smoke for the dependency-cruiser rules of the Capability Foundations, run
 * against the real root `.dependency-cruiser.mjs` and its real options over a
 * fixture tree on disk: `foundations-entered-by-the-top-layer` (from outside,
 * only the top layer's package, by its name) and
 * `foundations-layers-import-by-name` (between packages of the tier, never by
 * a path). It writes files and links folders, so it is a smoke and not an
 * in-process test.
 *
 * Each case, in `depcruise-foundations-entry-cases.ts`, is one file that
 * reaches one thing: by an import, a type import, a re-export or an import
 * for its effect alone. A case that should be refused must be reported by its
 * rule, at its file; a lawful one must be reported by neither rule.
 *
 * How the configuration reads the list of layers is proved by the smoke
 * `depcruise-foundations-layers.smoke.ts`.
 *
 * What this smoke does not prove, and where it is held instead: that a
 * manifest lists only what it may (the foundations validator); an import by
 * a tsconfig `paths` alias (review).
 */
const smokeDir = fileURLToPath(new URL('.', import.meta.url));
const repoRoot = path.resolve(smokeDir, '..', '..');
const TOP = topLayerFolder(repoRoot);
const CASES = casesFor(TOP);

/** The path an import from `from` writes to reach `to`. */
function specifierOf(from: string, to: string): string {
  if (to.startsWith('@')) {
    return to;
  }
  const relative = path.posix.relative(path.posix.dirname(from), to);
  return relative.replace(/\.ts$/u, '.js');
}

/** The one statement by which a file reaches what it imports. */
function statementOf(form: Form, specifier: string): string {
  switch (form) {
    case 'import':
    case 'import type':
      return `${form} { x } from '${specifier}';\nexport { x };\n`;
    case 'export':
      return `export { x } from '${specifier}';\n`;
    case 'effect':
      return `import '${specifier}';\n`;
    default: {
      const exhaustive: never = form;
      return exhaustive;
    }
  }
}

function fail(message: string): never {
  process.stderr.write(`depcruise-foundations-entry smoke: ${message}\n`);
  process.exit(1);
}

const fixture = makeDepcruiseFixture('oak-depcruise-foundations-');
let violations: readonly FixtureViolation[];
try {
  const write = fixture.writeFile;
  const exportsOf = (subpath: string) => ({
    [`./${subpath}`]: {
      types: `./dist/${subpath}/index.d.ts`,
      import: `./dist/${subpath}/index.js`,
    },
  });
  write(
    `${INNER}/package.json`,
    JSON.stringify({
      name: INNER_NAME,
      type: 'module',
      exports: exportsOf('x'),
    }),
  );
  write(
    `${TOP}/package.json`,
    JSON.stringify({
      name: '@oaknational/foundations',
      type: 'module',
      exports: {
        ...exportsOf('a/face'),
        './other': { import: './dist-old/other/index.js' },
      },
    }),
  );
  write(`${INNER}/dist/x/index.js`, 'export const x = 1;\n');
  write(`${TOP}/dist/a/face/index.js`, 'export const x = 1;\n');
  write(`${TOP}/dist-old/other/index.js`, 'export const x = 1;\n');
  // As pnpm links what a manifest lists: the inner layer into the outer and
  // into agent-tools, the top into core. Apps link nothing, so a name there
  // is unresolved, as it is before a build.
  fixture.linkFolder(`${OUTER}/node_modules/${INNER_NAME}`, INNER);
  fixture.linkFolder(`agent-tools/node_modules/${INNER_NAME}`, INNER);
  fixture.linkFolder('packages/core/a/node_modules/@oaknational/foundations', TOP);
  for (const { from, to, form = 'import' } of CASES) {
    if (!to.startsWith('@')) {
      write(to, 'export const x = 1;\n');
    }
    write(from, statementOf(form, specifierOf(from, to)));
  }
  violations = await cruiseFixture({
    repoRoot,
    fixtureDir: fixture.dir,
    ruleNames: [ENTRY, BY_NAME],
    scanDirs: ['packages', 'apps', 'agent-tools'],
  });
} finally {
  fixture.remove();
}

const wrong = CASES.flatMap(({ reach, from, refusedBy }) => {
  const rules = violations
    .filter((violation) => violation.from === from && violation.ruleSeverity === 'error')
    .map(({ ruleName }) => ruleName);
  const expected = refusedBy === undefined ? [] : [refusedBy];
  return JSON.stringify([...new Set(rules)]) === JSON.stringify(expected)
    ? []
    : [`${reach} (${from}): expected ${JSON.stringify(expected)}, got ${JSON.stringify(rules)}`];
});
if (wrong.length > 0) {
  fail(`${String(wrong.length)} case(s) wrong:\n${wrong.join('\n')}`);
}
const refused = CASES.filter(({ refusedBy }) => refusedBy !== undefined).length;
process.stdout.write(
  `depcruise-foundations-entry smoke OK: ${String(refused)} reaches refused, ${String(CASES.length - refused)} passed\n`,
);
