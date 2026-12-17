/**
 * The rule of how much one folder of the foundations holds, and how a folder
 * over a limit is mended: a crowded one is divided, a package's root holds its
 * named files alone, and two folders that cannot be divided are capped.
 *
 * @packageDocumentation
 */

import { type Finding } from './foundations-findings.js';
import { type Folder } from './foundations-folders.js';

/** The most a folder of the foundations holds directly. */
export interface FolderLimits {
  readonly typescriptFiles: number;
  /** Files of every kind, TypeScript files among them. */
  readonly files: number;
  readonly folders: number;
}

/**
 * Where a folder stands, which decides how it is judged: `packages/foundations`
 * itself, the root of the top layer's package, the root of any other package,
 * or a folder inside a package.
 */
export type Standing = 'tier' | 'top-layer-root' | 'package-root' | 'inside';

/** A TypeScript file, a test and a declaration file among them. */
export const TYPESCRIPT_FILE = /\.[cm]?tsx?$/u;

/** The files a package's root may hold, and no other. */
const ROOT_FILES: ReadonlySet<string> = new Set([
  'package.json',
  'README.md',
  'eslint.config.ts',
  'tsconfig.json',
  'tsconfig.build.json',
  'vitest.config.ts',
  'stryker.config.json',
]);

const DIVIDE =
  'Divide along conceptual boundaries. Each boundary is a folder, and each folder has one ' +
  'strictly defined interface.';

/** A root cannot be divided as an element can, so a file that is not its own is moved. */
const CLEAR_THE_ROOT =
  "A package's root holds package.json, README.md, eslint.config.ts, tsconfig.json, " +
  'tsconfig.build.json, vitest.config.ts and stryker.config.json, and no other file. Move any ' +
  'other into the folder it belongs to, or give a tool its options in package.json.';

/** Every folder here is a package, and a package is never nested, so the count is a cap. */
const LAYERS_CAPPED =
  'The foundations hold seven packages at most: their layers, test-support and proofs, so five ' +
  'layers at most. A package cannot be nested to make room. Build the work in a layer there is.';

/** The top layer is divided once, into capabilities, so the count is a cap. */
const CAPABILITIES_CAPPED =
  'The top layer holds seven capabilities at most, each a folder of public faces, and a ' +
  'capability is not divided again. Offer the face from a capability there is.';

/**
 * Judge what one folder holds directly. At a package's root the files are
 * judged by name, and in `packages/foundations` by the rule of packages; every
 * other count leaves nothing out.
 *
 * @param limits - The most a folder holds.
 * @param folder - The folder.
 * @param standing - Where the folder stands.
 * @returns One finding for each limit it is over, and one for each file at a
 * package's root that is not one of the root's files.
 */
export function checkLimits(
  limits: FolderLimits,
  folder: Folder,
  standing: Standing,
): readonly Finding[] {
  const typescriptFiles = folder.files.filter((file) => TYPESCRIPT_FILE.test(file)).length;
  const counts = [
    {
      count: folder.folders.length,
      limit: limits.folders,
      of: 'folders',
      cure: ofFolders(standing),
    },
    ...(standing === 'inside'
      ? [
          {
            count: typescriptFiles,
            limit: limits.typescriptFiles,
            of: 'TypeScript files',
            cure: DIVIDE,
          },
          { count: folder.files.length, limit: limits.files, of: 'files', cure: DIVIDE },
        ]
      : []),
  ];
  return [
    ...counts
      .filter(({ count, limit }) => count > limit)
      .map(({ count, limit, of, cure }) =>
        overALimit(
          folder.path,
          `holds ${String(count)} ${of}; the limit is ${String(limit)}.`,
          cure,
        ),
      ),
    ...(standing === 'top-layer-root' || standing === 'package-root' ? strayAtTheRoot(folder) : []),
  ];
}

function ofFolders(standing: Standing): string {
  switch (standing) {
    case 'tier':
      return LAYERS_CAPPED;
    case 'top-layer-root':
      return CAPABILITIES_CAPPED;
    case 'package-root':
    case 'inside':
      return DIVIDE;
    default: {
      const exhaustive: never = standing;
      return exhaustive;
    }
  }
}

function strayAtTheRoot({ path, files }: Folder): readonly Finding[] {
  return files
    .filter((file) => !ROOT_FILES.has(file))
    .map((file) =>
      overALimit(`${path}/${file}`, "is a file a package's root does not hold.", CLEAR_THE_ROOT),
    );
}

function overALimit(path: string, what: string, cure: string): Finding {
  return { rule: 'foundations-folder-at-its-limit', path, what, cure };
}
