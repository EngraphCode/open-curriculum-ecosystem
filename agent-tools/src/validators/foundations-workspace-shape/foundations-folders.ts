/**
 * The folders of the foundations as git's paths draw them, and what each folder
 * of a package is: an element, a part of one, or a division that holds elements.
 *
 * @remarks
 * Pure: the tracked entries are handed in, and nothing else says what a folder
 * holds. A folder with nothing tracked in it is no folder here, as for git.
 *
 * @packageDocumentation
 */

import { type TrackedEntry } from '../../core/tracked-entries.js';

import {
  FOUNDATIONS_FOLDER,
  kindOfManifest,
  type FoundationsLayers,
  type ManifestKind,
} from './foundations-layers.js';

/** One folder, and the names of what it holds directly. */
export interface Folder {
  /** The path from the repository's root, with forward slashes. */
  readonly path: string;
  readonly files: readonly string[];
  readonly folders: readonly string[];
}

/** Every folder at or under `packages/foundations`, by its path. */
export type Folders = ReadonlyMap<string, Folder>;

/** What a folder of a package is, by where it stands and what it holds. */
type Place = 'element' | 'part' | 'division' | 'proof';

/** The folder, directly in a capability of the top layer, of that capability's proof. */
const PROOF_FOLDER = 'proof';

/**
 * The folders at a package's root that tools write. What is tracked in one is
 * refused for being there, and is judged as nothing else.
 */
export const WRITTEN_BY_TOOLS: ReadonlySet<string> = new Set([
  'dist',
  'coverage',
  'reports',
  '.turbo',
  '.stryker-tmp',
  'node_modules',
]);

/** The one of those that a tool may write, and the lint passes over, at any depth. */
export const INSTALLED = 'node_modules';

/** The interface file of an element or a part. */
export const INTERFACE_FILE = 'index.ts';

/** Whether a reader takes a file for a test, whether or not the test configuration runs it. */
export function isAnyTest(file: string): boolean {
  return file.endsWith('.test.ts');
}

/** A test file of an element or a part: a name the test configuration runs. */
export const TEST_FILE = /\.(?:unit|integration)\.test\.ts$/u;

/** A folder of a package, and what it is there. */
export interface PlacedFolder {
  readonly place: Place;
  readonly folder: Folder;
}

/** A folder directly in `packages/foundations`. */
export interface PackageFolder {
  readonly folder: Folder;
  /** Whose package the list and the folder's name make it. */
  readonly kind: ManifestKind;
}

/**
 * Draw the folders at and under `packages/foundations`.
 *
 * @param entries - Tracked entries; those outside the folder are passed over.
 * @returns Each folder that holds something tracked, at any depth.
 */
export function readFolders(entries: readonly TrackedEntry[]): Folders {
  const folders = new Map<string, { files: Set<string>; folders: Set<string> }>();
  const at = (path: string) => {
    const known = folders.get(path) ?? { files: new Set<string>(), folders: new Set<string>() };
    folders.set(path, known);
    return known;
  };
  for (const { path } of entries) {
    if (!path.startsWith(`${FOUNDATIONS_FOLDER}/`)) {
      continue;
    }
    const names = path.slice(FOUNDATIONS_FOLDER.length + 1).split('/');
    let folder = FOUNDATIONS_FOLDER;
    for (const name of names.slice(0, -1)) {
      at(folder).folders.add(name);
      folder = `${folder}/${name}`;
    }
    at(folder).files.add(nameOf(path));
  }
  return new Map(
    Array.from(folders, ([path, held]) => [
      path,
      { path, files: [...held.files], folders: [...held.folders] },
    ]),
  );
}

/**
 * The packages: every folder directly in `packages/foundations`, each with what
 * the list makes of its name.
 *
 * @param layers - The list of layers.
 * @param folders - The folders drawn from what git tracks.
 * @returns The packages, those the list does not name among them.
 */
export function packageFolders(
  layers: FoundationsLayers,
  folders: Folders,
): readonly PackageFolder[] {
  return foldersIn(folders, FOUNDATIONS_FOLDER).map((folder) => ({
    folder,
    kind: kindOfManifest(layers, `${folder.path}/package.json`),
  }));
}

/**
 * Whether a package is one that holds elements: a layer's.
 *
 * @param kind - Whose package it is.
 * @returns False for `proofs`, and for a folder the list does not name.
 */
export function holdsElements({ kind }: ManifestKind): boolean {
  return kind === 'layer';
}

/**
 * Say what each folder of a package is, at any depth. Directly in the package
 * or in a division, a folder that holds only folders is a division, and so is
 * one that holds elements and has neither an interface nor a test of its own,
 * whatever file stands beside them. Any other is an element. Every folder
 * inside an element, however far down, is a part. In the top layer, a folder
 * named `proof` directly in a capability is that capability's proof, and the
 * folders inside it are its parts.
 *
 * @param folders - The folders drawn from what git tracks.
 * @param packagePath - The path of the package.
 * @param isTop - Whether the package is the top layer's.
 * @returns Every element, part, division and proof. The folders tools write
 * are none of them.
 */
export function placeFolders(
  folders: Folders,
  packagePath: string,
  isTop: boolean,
): readonly PlacedFolder[] {
  return foldersIn(folders, packagePath)
    .filter(({ path }) => !WRITTEN_BY_TOOLS.has(nameOf(path)))
    .flatMap((folder) =>
      isTop && isDivision(folders, folder)
        ? placeCapability(folders, folder)
        : placeFolder(folders, folder),
    );
}

/** A capability of the top layer, its proof, and every folder inside them. */
function placeCapability(folders: Folders, capability: Folder): readonly PlacedFolder[] {
  return [
    { place: 'division', folder: capability },
    ...foldersIn(folders, capability.path).flatMap((inner) =>
      nameOf(inner.path) === PROOF_FOLDER
        ? [{ place: 'proof' as const, folder: inner }, ...partsIn(folders, inner)]
        : placeFolder(folders, inner),
    ),
  ];
}

/** A folder where a division or an element may stand, and every folder inside it. */
function placeFolder(folders: Folders, folder: Folder): readonly PlacedFolder[] {
  if (isDivision(folders, folder)) {
    return [
      { place: 'division', folder },
      ...foldersIn(folders, folder.path).flatMap((inner) => placeFolder(folders, inner)),
    ];
  }
  return [{ place: 'element', folder }, ...partsIn(folders, folder)];
}

/** Every folder inside an element or a part, each a part. */
function partsIn(folders: Folders, { path }: Folder): readonly PlacedFolder[] {
  return foldersIn(folders, path).flatMap((part) => [
    { place: 'part' as const, folder: part },
    ...partsIn(folders, part),
  ]);
}

function foldersIn(folders: Folders, path: string): readonly Folder[] {
  return (folders.get(path)?.folders ?? []).flatMap((name) => {
    const folder = folders.get(`${path}/${name}`);
    return folder === undefined || name === INSTALLED ? [] : [folder];
  });
}

function isDivision(folders: Folders, { path, files }: Folder): boolean {
  if (files.length === 0) {
    return true;
  }
  const isAUnit = files.includes(INTERFACE_FILE) || files.some(isAnyTest);
  return !isAUnit && foldersIn(folders, path).some((inner) => inner.files.includes(INTERFACE_FILE));
}

/** The last name of a path. */
export function nameOf(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}
