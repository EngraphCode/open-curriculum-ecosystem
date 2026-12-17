import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  cruiseFixture,
  makeDepcruiseFixture,
  topLayerFolder,
  type FixtureViolation,
} from '../tests/test-helpers/depcruise-fixture.js';

/**
 * Smoke for the dependency-cruiser rules of the Capability Foundations, run
 * against the real root `.dependency-cruiser.mjs` and its real options over a
 * fixture tree on disk: `foundations-entered-by-the-top-layer` (from outside,
 * only the top layer's package, by its name) and
 * `foundations-layers-import-by-name` (between packages of the tier, never by
 * a path). It writes files and links folders, so it is a smoke and not an
 * in-process test.
 *
 * Each case is one file that imports one thing. A case that should be
 * refused must be reported by its rule, at its file; a lawful one must be
 * reported by neither rule. The fixture names its inner layers `inner` and
 * `outer`, and takes the top layer's folder from the repository's own list,
 * so no case names a real layer.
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
const ENTRY = 'foundations-entered-by-the-top-layer';
const BY_NAME = 'foundations-layers-import-by-name';

interface Case {
  /** What the case reaches, as the report names it. */
  readonly reach: string;
  /** The importing file, from the fixture's root. */
  readonly from: string;
  /** What it imports: a path in the fixture, or a specifier that starts with `@`. */
  readonly to: string;
  readonly keyword?: string;
  /** The rule that must refuse it; none for a lawful reach. */
  readonly refusedBy?: string;
}

const CASES: readonly Case[] = [
  // From outside the tier.
  {
    reach: 'a source file by its path, from core',
    from: 'packages/core/a/src/by-path.ts',
    to: 'packages/foundations/inner/x/index.ts',
    refusedBy: ENTRY,
  },
  {
    reach: 'a type by its path, from core',
    from: 'packages/core/a/src/type-by-path.ts',
    to: 'packages/foundations/inner/x/index.ts',
    keyword: 'import type',
    refusedBy: ENTRY,
  },
  {
    reach: 'a source file by its path, from libs',
    from: 'packages/libs/b/src/by-path.ts',
    to: 'packages/foundations/inner/x/index.ts',
    refusedBy: ENTRY,
  },
  {
    reach: 'a source file by its path, from apps',
    from: 'apps/c/src/by-path.ts',
    to: 'packages/foundations/inner/x/index.ts',
    refusedBy: ENTRY,
  },
  {
    reach: 'a type by its path, from apps',
    from: 'apps/c/src/type-by-path.ts',
    to: `${TOP}/a/face/index.ts`,
    keyword: 'import type',
    refusedBy: ENTRY,
  },
  {
    reach: 'the build of a layer below the top, from agent-tools',
    from: 'agent-tools/src/inner-build.ts',
    to: 'packages/foundations/inner/dist/x/index.js',
    refusedBy: ENTRY,
  },
  {
    reach: "a type from a lower layer's build, from agent-tools",
    from: 'agent-tools/src/inner-build-type.ts',
    to: 'packages/foundations/inner/dist/x/index.js',
    keyword: 'import type',
    refusedBy: ENTRY,
  },
  {
    reach: "the top layer's source, from core",
    from: 'packages/core/a/src/top-source.ts',
    to: `${TOP}/a/face/index.ts`,
    refusedBy: ENTRY,
  },
  {
    reach: "the top layer's build by a path, from core",
    from: 'packages/core/a/src/top-build-by-path.ts',
    to: `${TOP}/dist/a/face/index.js`,
    refusedBy: ENTRY,
  },
  {
    reach: 'an inner package by a name not yet built, from core',
    from: 'packages/core/a/src/unbuilt.ts',
    to: '@oaknational/foundations-inner/x',
    refusedBy: ENTRY,
  },
  {
    reach: "the top layer's package by its name, from core",
    from: 'packages/core/a/src/top-by-name.ts',
    to: '@oaknational/foundations/a/face',
  },
  {
    reach: 'a folder whose name only begins as the foundations do, from core',
    from: 'packages/core/a/src/another-folder.ts',
    to: 'packages/foundations-x/y/index.ts',
  },
  // Inside the tier.
  {
    reach: "another layer's source by a path",
    from: 'packages/foundations/outer/y/index.ts',
    to: 'packages/foundations/inner/x/index.ts',
    refusedBy: BY_NAME,
  },
  {
    reach: "another layer's build by a path",
    from: 'packages/foundations/outer/y/build-by-path.ts',
    to: 'packages/foundations/inner/dist/x/index.js',
    refusedBy: BY_NAME,
  },
  {
    reach: "another layer's source by a path, from a test",
    from: 'packages/foundations/outer/y/index.unit.test.ts',
    to: 'packages/foundations/inner/x/index.ts',
    refusedBy: BY_NAME,
  },
  {
    reach: "the top layer's source by a path, from a layer",
    from: 'packages/foundations/outer/y/top-by-path.ts',
    to: `${TOP}/a/face/index.ts`,
    refusedBy: BY_NAME,
  },
  {
    reach: 'another layer by its name',
    from: 'packages/foundations/outer/y/by-name.ts',
    to: '@oaknational/foundations-inner/x',
  },
  {
    reach: 'its own package by a path',
    from: 'packages/foundations/outer/y/own.ts',
    to: 'packages/foundations/outer/z/index.ts',
  },
];

/** The path an import from `from` writes to reach `to`. */
function specifierOf(from: string, to: string): string {
  if (to.startsWith('@')) {
    return to;
  }
  const relative = path.posix.relative(path.posix.dirname(from), to);
  return relative.replace(/\.ts$/u, '.js');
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
    'packages/foundations/inner/package.json',
    JSON.stringify({
      name: '@oaknational/foundations-inner',
      type: 'module',
      exports: exportsOf('x'),
    }),
  );
  write(
    `${TOP}/package.json`,
    JSON.stringify({
      name: '@oaknational/foundations',
      type: 'module',
      exports: exportsOf('a/face'),
    }),
  );
  write('packages/foundations/inner/dist/x/index.js', 'export const x = 1;\n');
  write(`${TOP}/dist/a/face/index.js`, 'export const x = 1;\n');
  // As pnpm links what a manifest lists: the inner layer into the outer, the top into core.
  fixture.linkFolder(
    'packages/foundations/outer/node_modules/@oaknational/foundations-inner',
    'packages/foundations/inner',
  );
  fixture.linkFolder('packages/core/a/node_modules/@oaknational/foundations', TOP);
  for (const { from, to, keyword = 'import' } of CASES) {
    if (!to.startsWith('@')) {
      write(to, 'export const x = 1;\n');
    }
    write(from, `${keyword} { x } from '${specifierOf(from, to)}';\nexport { x };\n`);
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
