/**
 * The rules of packages: `packages/foundations` holds its list, its README and
 * packages alone, and every folder there is a package the list gives a place, named for its folder and declared to be of the foundations'
 * class, and no manifest anywhere else declares that class.
 *
 * @remarks
 * Pure: the list of layers, the tracked entries and the manifests are handed
 * in. A manifest that is not a JSON object is refused by the rules of what a
 * manifest lists, and has no finding here.
 *
 * @packageDocumentation
 */

import { type JsonObject } from '../../core/json.js';
import { type TrackedEntry } from '../../core/tracked-entries.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding } from './foundations-findings.js';
import {
  INSTALLED,
  packageFolders,
  readFolders,
  type Folders,
  type PackageFolder,
} from './foundations-folders.js';
import {
  FOUNDATIONS_FOLDER,
  kindOfManifest,
  packageNameOfLayer,
  PROOFS_PACKAGE,
  TEST_SUPPORT_PACKAGE,
  type FoundationsLayers,
  type ManifestKind,
} from './foundations-layers.js';
import { manifestObject } from './foundations-manifest-reading.js';

/** The files `packages/foundations` holds beside its packages, and no other. */
const TIER_FILES: ReadonlySet<string> = new Set(['README.md', 'layers.json']);

/** The class every package of the foundations states, in its manifest's `workspaceClass`. */
const CLASS = 'capability-foundations';

/**
 * Judge every folder of the foundations as a package, and every manifest of the
 * repository for the class it states.
 *
 * @param layers - The list of layers.
 * @param entries - Every tracked entry.
 * @param manifests - Every tracked `package.json`.
 * @returns One finding for each file in `packages/foundations` but its list and
 * README, and for a `node_modules` there; one for a folder that is no package
 * of the list, or that has no manifest; and one for each wrong name or class.
 */
export function checkPackages(
  layers: FoundationsLayers,
  entries: readonly TrackedEntry[],
  manifests: readonly ScanFile[],
): readonly Finding[] {
  const textOf = new Map(manifests.map(({ path, content }) => [path, content]));
  const folders = readFolders(entries);
  return [
    ...checkTier(folders),
    ...packageFolders(layers, folders).flatMap((each) => checkPackage(layers, each, textOf)),
    ...manifests.filter((manifest) => isDeclaredOutside(layers, manifest)).map(classOutside),
  ];
}

/** What `packages/foundations` holds directly that is neither its list, its README nor a package. */
function checkTier(folders: Folders): readonly Finding[] {
  const tier = folders.get(FOUNDATIONS_FOLDER);
  if (tier === undefined) {
    return [];
  }
  const installed = tier.folders.includes(INSTALLED)
    ? [
        {
          rule: 'foundations-packages-are-the-list' as const,
          path: `${FOUNDATIONS_FOLDER}/${INSTALLED}`,
          what: 'is a folder of installed packages, and holds a tracked file.',
          cure:
            'Untrack it. What is installed is never tracked, and a package here lists what it ' +
            'uses in its manifest.',
        },
      ]
    : [];
  const files = tier.files
    .filter((file) => !TIER_FILES.has(file))
    .map((file) => ({
      rule: 'foundations-packages-are-the-list' as const,
      path: `${FOUNDATIONS_FOLDER}/${file}`,
      what: 'is a file in packages/foundations outside every package.',
      cure:
        'packages/foundations holds layers.json, README.md and its packages, and no other file. ' +
        'Move the file into the package it belongs to.',
    }));
  return [...files, ...installed];
}

function checkPackage(
  layers: FoundationsLayers,
  { folder, kind }: PackageFolder,
  textOf: ReadonlyMap<string, string>,
): readonly Finding[] {
  const expected = packageNameOf(layers, kind);
  if (expected === undefined) {
    return [notInTheList(folder.path)];
  }
  const path = `${folder.path}/package.json`;
  const text = textOf.get(path);
  if (text === undefined) {
    return [withoutAManifest(folder.path)];
  }
  const manifest = manifestObject(text);
  return manifest === undefined
    ? []
    : [...checkName(path, manifest, expected), ...checkClass(path, manifest)];
}

/** The name a package takes from its folder, or `undefined` for a folder that is no package. */
function packageNameOf(layers: FoundationsLayers, kind: ManifestKind): string | undefined {
  switch (kind.kind) {
    case 'layer':
      return packageNameOfLayer(layers, kind.layer);
    case 'test-support':
      return TEST_SUPPORT_PACKAGE;
    case 'proofs':
      return PROOFS_PACKAGE;
    case 'unlisted-folder':
    case 'misplaced':
    case 'estate':
      return undefined;
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}

function checkName(path: string, { name }: JsonObject, expected: string): readonly Finding[] {
  if (name === expected) {
    return [];
  }
  return [
    {
      rule: 'foundations-packages-are-the-list',
      path,
      what: `is named ${typeof name === 'string' ? name : 'nothing'}; its folder gives ${expected}.`,
      cure: `Name it ${expected}: a package takes its name from its folder.`,
    },
  ];
}

function checkClass(path: string, { workspaceClass }: JsonObject): readonly Finding[] {
  if (workspaceClass === CLASS) {
    return [];
  }
  return [
    {
      rule: 'foundations-packages-are-the-list',
      path,
      what: `does not state the class ${CLASS}.`,
      cure:
        'Every package under packages/foundations declares the class on its manifest: ' +
        `"workspaceClass": "${CLASS}".`,
    },
  ];
}

function isDeclaredOutside(layers: FoundationsLayers, { path, content }: ScanFile): boolean {
  return (
    kindOfManifest(layers, path).kind === 'estate' &&
    manifestObject(content)?.workspaceClass === CLASS
  );
}

function classOutside({ path }: ScanFile): Finding {
  return {
    rule: 'foundations-packages-are-the-list',
    path,
    what: `states the class ${CLASS} outside packages/foundations.`,
    cure:
      'The class is declared where ADR-041 places it. Move the package under ' +
      'packages/foundations, at its layer, or remove the declaration.',
  };
}

function notInTheList(path: string): Finding {
  return {
    rule: 'foundations-packages-are-the-list',
    path,
    what: 'is a folder that packages/foundations/layers.json does not name.',
    cure: 'Add the layer to the list at its place, or move the folder into the layer it belongs to.',
  };
}

function withoutAManifest(path: string): Finding {
  return {
    rule: 'foundations-packages-are-the-list',
    path,
    what: 'has no package.json at its root.',
    cure:
      'Every folder directly in packages/foundations is a package. Give it its manifest, or ' +
      'remove the folder.',
  };
}
