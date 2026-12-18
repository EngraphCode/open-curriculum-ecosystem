/**
 * The cases of the smoke `depcruise-foundations-entry.smoke.ts`: each one
 * file that reaches one thing, and the rule that must refuse it, or none.
 *
 * The fixture's inner layers are named `inner_layer` and `outer_layer`. A
 * layer's name is lower-case letters, digits and hyphens, so no layer of the
 * repository's list can share either name; the top layer's folder is taken
 * from that list.
 */

export const ENTRY = 'foundations-entered-by-the-top-layer';
export const BY_NAME = 'foundations-layers-import-by-name';

/** The fixture's lower layer, which the outer one lists. */
export const INNER = 'packages/foundations/inner_layer';
/** The fixture's upper layer. */
export const OUTER = 'packages/foundations/outer_layer';
/** The lower layer's package name. */
export const INNER_NAME = '@oaknational/foundations-inner_layer';

/** How a file reaches what it imports. */
export type Form = 'import' | 'import type' | 'export' | 'effect';

export interface Case {
  /** What the case reaches, as the report names it. */
  readonly reach: string;
  /** The importing file, from the fixture's root. */
  readonly from: string;
  /** What it imports: a path in the fixture, or a specifier that starts with `@`. */
  readonly to: string;
  /** How the file reaches it: an import (the default), a type import, a re-export or an import for its effect alone. */
  readonly form?: Form;
  /** The rule that must refuse it; none for a lawful reach. */
  readonly refusedBy?: string;
}

/** Where a case names the top layer's folder, which the repository's list gives. */
const TOP = '<top>';

/** Every case, the top layer's folder written as {@link TOP}. */
const CASES: readonly Case[] = [
  // From outside the tier.
  {
    reach: 'a source file by its path, from core',
    from: 'packages/core/a/src/by-path.ts',
    to: `${INNER}/x/index.ts`,
    refusedBy: ENTRY,
  },
  {
    reach: 'a type by its path, from core',
    from: 'packages/core/a/src/type-by-path.ts',
    to: `${INNER}/x/index.ts`,
    form: 'import type',
    refusedBy: ENTRY,
  },
  {
    reach: 'a source file by its path, from libs',
    from: 'packages/libs/b/src/by-path.ts',
    to: `${INNER}/x/index.ts`,
    refusedBy: ENTRY,
  },
  {
    reach: 'a source file by its path, from apps',
    from: 'apps/c/src/by-path.ts',
    to: `${INNER}/x/index.ts`,
    refusedBy: ENTRY,
  },
  {
    reach: 'a type by its path, from apps',
    from: 'apps/c/src/type-by-path.ts',
    to: `${TOP}/a/face/index.ts`,
    form: 'import type',
    refusedBy: ENTRY,
  },
  {
    reach: 'the build of a layer below the top, from agent-tools',
    from: 'agent-tools/src/inner-build.ts',
    to: `${INNER}/dist/x/index.js`,
    refusedBy: ENTRY,
  },
  {
    reach: "a type from a lower layer's build, from agent-tools",
    from: 'agent-tools/src/inner-build-type.ts',
    to: `${INNER}/dist/x/index.js`,
    form: 'import type',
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
    to: `${INNER_NAME}/x`,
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
  {
    reach: 'a source file by a re-export, from apps',
    from: 'apps/c/src/re-export.ts',
    to: `${INNER}/x/index.ts`,
    form: 'export',
    refusedBy: ENTRY,
  },
  {
    reach: "a lower layer's build for its effect alone, from libs",
    from: 'packages/libs/b/src/effect.ts',
    to: `${INNER}/dist/x/index.js`,
    form: 'effect',
    refusedBy: ENTRY,
  },
  {
    reach: 'an inner package by a name not yet built, from apps',
    from: 'apps/c/src/unbuilt.ts',
    to: `${INNER_NAME}/x`,
    refusedBy: ENTRY,
  },
  {
    reach: 'an inner package by its name, built, from agent-tools',
    from: 'agent-tools/src/inner-by-name.ts',
    to: `${INNER_NAME}/x`,
    refusedBy: ENTRY,
  },
  {
    reach: "a face the top layer's package offers from outside its build, from core",
    from: 'packages/core/a/src/top-outside-build.ts',
    to: '@oaknational/foundations/other',
    refusedBy: ENTRY,
  },
  // Inside the tier.
  {
    reach: "another layer's source by a path",
    from: `${OUTER}/y/index.ts`,
    to: `${INNER}/x/index.ts`,
    refusedBy: BY_NAME,
  },
  {
    reach: "another layer's build by a path",
    from: `${OUTER}/y/build-by-path.ts`,
    to: `${INNER}/dist/x/index.js`,
    refusedBy: BY_NAME,
  },
  {
    reach: "another layer's source by a path, from a test",
    from: `${OUTER}/y/index.unit.test.ts`,
    to: `${INNER}/x/index.ts`,
    refusedBy: BY_NAME,
  },
  {
    reach: "the top layer's source by a path, from a layer",
    from: `${OUTER}/y/top-by-path.ts`,
    to: `${TOP}/a/face/index.ts`,
    refusedBy: BY_NAME,
  },
  {
    reach: 'another layer by its name',
    from: `${OUTER}/y/by-name.ts`,
    to: `${INNER_NAME}/x`,
  },
  {
    reach: 'its own package by a path',
    from: `${OUTER}/y/own.ts`,
    to: `${OUTER}/z/index.ts`,
  },
];

/**
 * Every case, with the top layer's folder given.
 *
 * @param top - The top layer's folder, from the repository's list.
 * @returns The cases.
 */
export function casesFor(top: string): readonly Case[] {
  return CASES.map((given) => ({
    ...given,
    from: given.from.replace(TOP, top),
    to: given.to.replace(TOP, top),
  }));
}
