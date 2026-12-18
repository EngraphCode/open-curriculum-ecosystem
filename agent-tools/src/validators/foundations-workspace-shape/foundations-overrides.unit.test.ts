/**
 * Proves the source of `foundations-overrides.ts`, over workspace files each
 * case writes: which overrides and extensions are refused, that a pnpmfile is
 * refused wherever it is named or tracked, and that a file that cannot be read
 * is itself refused.
 */
import { describe, expect, it } from 'vitest';

import { checkOverrides } from './foundations-overrides.js';

const TOOLS = { every: ['a-tool', '@a-scope/a-tool'], testSupport: ['a-helper-tool'] };

/** A workspace file that overrides one name with one specifier. */
function overriding(name: string, specifier: string): string {
  return `packages:\n  - agent-tools\noverrides:\n  '${name}': '${specifier}'\n`;
}

/** The workspace file given, judged with the tools above and the paths given as tracked. */
function check(text: string, paths: readonly string[] = []) {
  return checkOverrides(
    text,
    TOOLS,
    paths.map((path) => ({ path, mode: '100644' })),
  );
}

/** What is said of a file that cannot be read, before the reason. */
const UNREADABLE = 'could not be read, so its overrides and extensions could not be checked.';

/** What is said of a package of the foundations overridden by the key given. */
function overriddenWith(name: string, specifier: string): string {
  return `overrides ${name} with ${specifier}, so the package a manifest lists by name may not be the one installed.`;
}

describe('checkOverrides', () => {
  it('refuses an override of a package of the foundations, and says which', () => {
    expect(check(overriding('@oaknational/foundations-parts', 'npm:lodash@4'))).toStrictEqual([
      {
        rule: 'foundations-read-whole',
        path: 'pnpm-workspace.yaml',
        what: 'overrides @oaknational/foundations-parts with npm:lodash@4, so the package a manifest lists by name may not be the one installed.',
        cure: 'Remove the override: a package of the foundations is installed as the manifests list it.',
      },
    ]);
  });

  it.each([
    '@oaknational/foundations',
    '@oaknational/foundations-a-name-no-package-has',
    '@oaknational/foundations-parts@1',
    'a-package>@oaknational/foundations-parts',
    'a-package@2>@oaknational/foundations-parts@^1',
    '@oaknational/foundations-parts>a-package',
  ])('refuses the key %s', (name) => {
    expect(check(overriding(name, '1.0.0'))).toStrictEqual([
      expect.objectContaining({ what: overriddenWith(name, '1.0.0') }),
    ]);
  });

  it.each([
    'npm:@oaknational/foundations-parts@1.0.0',
    'npm:@oaknational/foundations',
    'link:packages/foundations/parts',
    'file:./packages/foundations/parts',
    'link:packages/foundations',
    'link:packages/foundations/',
    'link:./packages/../packages/foundations/parts',
    'file:packages//foundations/./parts',
    'portal:packages/core/../foundations/parts',
    'link:../a-checkout/packages/foundations/parts',
    './packages/core/../foundations/parts',
  ])('refuses another name that installs %s', (specifier) => {
    expect(check(overriding('a-package', specifier))).toStrictEqual([
      expect.objectContaining({ what: overriddenWith('a-package', specifier) }),
    ]);
  });

  it.each([
    ['a-package@^6', '>=6.29.1 <7'],
    ['@oaknational/foundationsx', '1.0.0'],
    ['@oaknational/result', 'workspace:*'],
    ['a-package', 'npm:@oaknational/foundationsx@1'],
    ['a-package', 'link:packages/foundations-x/y'],
    ['a-package', 'link:packages/foundations/../core/a'],
    ['a-package', 'npm:another@1'],
    ['a-package', 'https://example.com/a-package.tgz'],
    ['another>a-tool', 'npm:another@1'],
    ['a-toolx', 'npm:another@1'],
    ['a-tool', '>=1.0.0 <2'],
    ['@a-scope/a-tool@^1', '^1.2.3'],
    ['a-tool', '$a-tool'],
  ])('passes the override of %s with %s', (name, specifier) => {
    expect(check(overriding(name, specifier))).toStrictEqual([]);
  });

  it.each([
    ['a-tool', 'npm:another@1'],
    ['a-tool@^1', 'npm:another@1'],
    ['@a-scope/a-tool', 'link:tools/a-tool'],
    ['@a-scope/a-tool@1', 'https://example.com/a-tool.tgz'],
    ['a-helper-tool', 'file:tools/a-helper-tool'],
  ])('refuses the override of the tool %s with %s', (name, specifier) => {
    expect(check(overriding(name, specifier))).toStrictEqual([
      {
        rule: 'foundations-read-whole',
        path: 'pnpm-workspace.yaml',
        what: `overrides ${name} with ${specifier}, so the tool the foundations list by that name may not be the one installed.`,
        cure: 'Override a tool of the foundations with a version or a range, or remove the override.',
      },
    ]);
  });

  it('finds each override that names a package of the foundations, among others', () => {
    const text = [
      'overrides:',
      "  '@oaknational/foundations': '1.0.0'",
      "  a-package: '1.0.0'",
      "  another: 'npm:@oaknational/foundations-steps@1'",
    ].join('\n');
    expect(check(text).map(({ what }) => what)).toStrictEqual([
      overriddenWith('@oaknational/foundations', '1.0.0'),
      overriddenWith('another', 'npm:@oaknational/foundations-steps@1'),
    ]);
  });

  it('passes a workspace file with no overrides', () => {
    expect(check('packages:\n  - agent-tools\n')).toStrictEqual([]);
  });

  it.each([
    { file: 'that is not a mapping', text: '- agent-tools', reason: 'The file is not a mapping.' },
    {
      file: 'whose overrides are a list',
      text: 'overrides:\n  - a-package',
      reason: 'The overrides are not a mapping.',
    },
    {
      file: 'whose overrides are null',
      text: 'overrides:',
      reason: 'The overrides are not a mapping.',
    },
    {
      file: 'that overrides a name with a number',
      text: 'overrides:\n  a-package: 1',
      reason: 'The override of a-package is not a string.',
    },
  ])('refuses a workspace file $file', ({ text, reason }) => {
    expect(check(text)).toStrictEqual([
      {
        rule: 'foundations-read-whole',
        path: 'pnpm-workspace.yaml',
        what: `${UNREADABLE} ${reason}`,
        cure: 'Mend the file so that it can be read.',
      },
    ]);
  });

  it('refuses a workspace file that is not YAML, with the reason on one line', () => {
    const whats = check('overrides: [').map(({ what }) => what);
    expect(whats).toHaveLength(1);
    expect(whats.join('')).toMatch(new RegExp(`^${UNREADABLE} The file is not YAML: [^\n]+$`, 'u'));
  });

  it.each([
    "'@oaknational/foundations-parts'",
    "'@oaknational/foundations-parts@1'",
    "'@oaknational/foundations'",
  ])('refuses an extension of %s', (key) => {
    const text = `packageExtensions:\n  ${key}:\n    dependencies:\n      lodash: '4'\n`;
    const name = key.slice(1, -1);
    expect(check(text)).toStrictEqual([
      {
        rule: 'foundations-read-whole',
        path: 'pnpm-workspace.yaml',
        what: `extends ${name} in packageExtensions, which gives it what its manifest does not list.`,
        cure: 'Remove the entry: a package of the foundations has what its manifest lists, and no more.',
      },
    ]);
  });

  it('passes an extension of another package', () => {
    const text = "packageExtensions:\n  a-package:\n    dependencies:\n      lodash: '4'\n";
    expect(check(text)).toStrictEqual([]);
  });

  it('refuses extensions that are not a mapping', () => {
    expect(check('packageExtensions: a-package\n')).toStrictEqual([
      expect.objectContaining({
        what: 'extends "a-package" in packageExtensions, which gives it what its manifest does not list.',
      }),
    ]);
  });

  it.each(['pnpmfile', 'globalPnpmfile'])('refuses the setting %s', (setting) => {
    expect(check(`${setting}: .pnpmfile.cjs\n`)).toStrictEqual([
      {
        rule: 'foundations-read-whole',
        path: 'pnpm-workspace.yaml',
        what: `sets ${setting}, so code may change any manifest as pnpm reads it.`,
        cure: 'Remove the setting: what a manifest lists is what is installed.',
      },
    ]);
  });

  it.each(['.pnpmfile.cjs', '.pnpmfile.mjs', 'pnpmfile.js', 'a/.pnpmfile.cjs'])(
    'refuses %s, tracked, even beside a file that cannot be read',
    (path) => {
      const finding = {
        rule: 'foundations-read-whole',
        path,
        what: 'is a pnpmfile, whose code may change any manifest as pnpm reads it.',
        cure: 'Remove the file: what a manifest lists is what is installed.',
      };
      expect(check('packages: []\n', [path])).toStrictEqual([finding]);
      expect(check('- a', [path])).toStrictEqual([
        expect.objectContaining({ what: `${UNREADABLE} The file is not a mapping.` }),
        finding,
      ]);
    },
  );

  it.each(['a-pnpmfile.cjs', '.pnpmfile.cjs.md', 'pnpmfile.ts'])('passes %s', (path) => {
    expect(check('packages: []\n', [path])).toStrictEqual([]);
  });
});
