/**
 * The rules of folders: how much one holds, that each element and part has one
 * interface and a test, and where an element sits in its package.
 *
 * @remarks
 * Pure: the list of layers, the limits and the tracked entries are handed in.
 * Nothing is left out of a count, and no folder is excused.
 *
 * @packageDocumentation
 */

import { type TrackedEntry } from '../../core/tracked-entries.js';

import { type Finding } from './foundations-findings.js';
import { checkLimits, type FolderLimits, type Standing } from './foundations-folder-limits.js';
import {
  ANY_TEST_FILE,
  holdsElements,
  INTERFACE_FILE,
  nameOf,
  packageFolders,
  placeFolders,
  readFolders,
  TEST_FILE,
  type Folder,
  type Folders,
  type PackageFolder,
  type PlacedFolder,
} from './foundations-folders.js';
import { FOLDER_NAME, FOUNDATIONS_FOLDER, type FoundationsLayers } from './foundations-layers.js';

const JAVASCRIPT_FILE = /\.[cm]?jsx?$/u;

/** A TypeScript file that a resolver may take for a folder's interface. */
const INDEX_FILE = /^index\.(?:d\.)?[cm]?tsx?$/u;

/**
 * Judge every folder of the foundations.
 *
 * @param layers - The list of layers.
 * @param limits - The most a folder holds.
 * @param entries - Every tracked entry.
 * @returns The folders over a limit, wherever they are; and, in each package
 * that holds elements, the folders too far down, the elements and parts without
 * one interface and a test, the JavaScript in its folders, and
 * the elements that sit where none may or are named as none may be.
 */
export function checkShape(
  layers: FoundationsLayers,
  limits: FolderLimits,
  entries: readonly TrackedEntry[],
): readonly Finding[] {
  const folders = readFolders(entries);
  return [
    ...[...folders.values()].flatMap((folder) =>
      checkLimits(limits, folder, standingOf(layers, folder.path)),
    ),
    ...packageFolders(layers, folders)
      .filter(({ kind }) => holdsElements(kind))
      .flatMap((each) => checkPackageShape(layers, folders, each)),
  ];
}

function checkPackageShape(
  layers: FoundationsLayers,
  folders: Folders,
  { folder, kind }: PackageFolder,
): readonly Finding[] {
  const isTop = kind.kind === 'layer' && kind.layer === layers.names.at(-1);
  const placed = placeFolders(folders, folder.path, isTop);
  return [
    ...placed.map((each) => each.folder).flatMap(javaScriptIn),
    ...placed.map((each) => each.folder).flatMap(unrunTestsIn),
    ...placed.flatMap(checkName),
    ...placed.flatMap(checkPlacedFolder),
    ...placed.flatMap((each) => elementsBesideADivisionIn(each, placed)),
    ...(isTop ? facesAtTheRoot(folder, placed) : elementsBesideADivision(folder, placed)),
  ];
}

/** Where a folder stands, by its depth under `packages/foundations` and the top layer's name. */
function standingOf(layers: FoundationsLayers, path: string): Standing {
  const names = path.slice(FOUNDATIONS_FOLDER.length + 1).split('/');
  if (path === FOUNDATIONS_FOLDER) {
    return 'tier';
  }
  if (names.length > 1) {
    return 'inside';
  }
  return names[0] === layers.names.at(-1) ? 'top-layer-root' : 'package-root';
}

function javaScriptIn({ path, files }: Folder): readonly Finding[] {
  return files
    .filter((file) => JAVASCRIPT_FILE.test(file))
    .map((file) => ({
      rule: 'foundations-interface-file',
      path: `${path}/${file}`,
      what: 'is JavaScript, which no type check and no interface holds.',
      cure: 'Write it in TypeScript.',
    }));
}

/** A test that the test configuration does not run proves nothing, and reads as if it did. */
function unrunTestsIn({ path, files }: Folder): readonly Finding[] {
  return files
    .filter((file) => ANY_TEST_FILE.test(file) && !TEST_FILE.test(file))
    .map((file) => ({
      rule: 'foundations-interface-file',
      path: `${path}/${file}`,
      what: 'is a test the test configuration does not run.',
      cure: 'Name a test so that it ends .unit.test.ts or .integration.test.ts.',
    }));
}

function checkName({ place, folder: { path } }: PlacedFolder): readonly Finding[] {
  const isInASpecifier = place === 'element' || place === 'division';
  if (!isInASpecifier || FOLDER_NAME.test(nameOf(path))) {
    return [];
  }
  return [
    {
      rule: 'foundations-where-an-element-sits',
      path,
      what: 'has a name that is not lower-case letters, digits and hyphens, opening with a letter.',
      cure: 'Rename the folder: its name is part of the specifier that an importer writes.',
    },
  ];
}

function checkPlacedFolder({ place, folder }: PlacedFolder): readonly Finding[] {
  switch (place) {
    case 'element':
    case 'part':
    case 'proof':
      return checkInterface(folder);
    case 'division':
      return folder.files.length === 0 ? [] : [filesOfADivision(folder)];
    default: {
      const exhaustive: never = place;
      return exhaustive;
    }
  }
}

function filesOfADivision({ path, files }: Folder): Finding {
  return {
    rule: 'foundations-where-an-element-sits',
    path,
    what: `holds elements, and ${files.join(', ')} beside them.`,
    cure:
      'A division holds elements and no file of its own. Move the file into the element it ' +
      'belongs to. Or, if this folder is itself an element, give it its index.ts and its test.',
  };
}

function checkInterface({ path, files }: Folder): readonly Finding[] {
  const breaches = [
    { is: !files.includes(INTERFACE_FILE), what: 'no index.ts' },
    { is: files.filter((file) => INDEX_FILE.test(file)).length > 1, what: 'a second index file' },
    { is: !files.some((file) => TEST_FILE.test(file)), what: 'no test file' },
  ];
  return breaches
    .filter(({ is }) => is)
    .map(({ what }) => ({
      rule: 'foundations-interface-file',
      path,
      what: `holds ${what}.`,
      cure:
        'Every element and every part has exactly one interface file, index.ts, and beside it ' +
        'a test file, whose name ends .unit.test.ts or .integration.test.ts.',
    }));
}

/** The top layer's elements are public faces, and each sits in a capability's folder. */
function facesAtTheRoot(root: Folder, placed: readonly PlacedFolder[]): readonly Finding[] {
  return elementsAtTheRoot(root, placed).map(({ folder }) => ({
    rule: 'foundations-where-an-element-sits',
    path: folder.path,
    what: 'is an element at the root of the top layer.',
    cure: "A public face sits in its capability's folder, and its specifier is fixed from its birth.",
  }));
}

/** Any other package is divided whole or not at all. */
function elementsBesideADivision(
  root: Folder,
  placed: readonly PlacedFolder[],
): readonly Finding[] {
  const isDivided = placed.some(({ place }) => place === 'division');
  if (!isDivided || elementsAtTheRoot(root, placed).length === 0) {
    return [];
  }
  return [
    {
      rule: 'foundations-where-an-element-sits',
      path: root.path,
      what: 'holds elements at its root and in divisions.',
      cure: 'A divided package holds every element in a division, each named for its idea.',
    },
  ];
}

/** A division holds elements or divisions, at any depth. */
function elementsBesideADivisionIn(
  { place, folder }: PlacedFolder,
  placed: readonly PlacedFolder[],
): readonly Finding[] {
  const inner = place === 'division' ? elementsAtTheRoot(folder, placed) : [];
  const directly = new Set(folder.folders.map((name) => `${folder.path}/${name}`));
  const holdsADivision = placed.some(
    (each) => each.place === 'division' && directly.has(each.folder.path),
  );
  if (inner.length === 0 || !holdsADivision) {
    return [];
  }
  return [
    {
      rule: 'foundations-where-an-element-sits',
      path: folder.path,
      what: 'holds elements beside a division.',
      cure: 'A division holds elements or divisions: move each element into a division of its idea.',
    },
  ];
}

function elementsAtTheRoot(root: Folder, placed: readonly PlacedFolder[]): readonly PlacedFolder[] {
  const atTheRoot = new Set(root.folders.map((name) => `${root.path}/${name}`));
  return placed.filter(({ place, folder }) => place === 'element' && atTheRoot.has(folder.path));
}
