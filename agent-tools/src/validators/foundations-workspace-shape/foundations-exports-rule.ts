/**
 * The rule that a package of the foundations is entered by its elements, and
 * the top's also by the proof of each capability that has one, and by nothing
 * else: its `exports` names each element by its name, and each proof as
 * `./proofs/<capability>`, in a form that names the folder it sits in, and no
 * other field opens a way in. The name is the address, so no two elements of
 * a package share one.
 *
 * @remarks
 * Pure: the list of layers, the tracked entries and the manifests are handed in.
 *
 * @packageDocumentation
 */

import { isJsonObject, type JsonObject } from '../../core/json.js';
import { type TrackedEntry } from '../../core/tracked-entries.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding } from './foundations-findings.js';
import {
  holdsElements,
  nameOf,
  packageFolders,
  placeFolders,
  readFolders,
} from './foundations-folders.js';
import { type FoundationsLayers } from './foundations-layers.js';
import { manifestObject } from './foundations-manifest-reading.js';

/** A folder a package exports: the key it is exported under, and its path in the package. */
interface Exported {
  readonly key: string;
  readonly path: string;
  /** What it is called where it is not exported. */
  readonly called: string;
  /** False for an element whose name another shares, which `sharedNames` answers. */
  readonly isJudged: boolean;
}

/**
 * Judge the `exports` of each package that holds elements.
 *
 * @param layers - The list of layers.
 * @param entries - Every tracked entry.
 * @param manifests - Every tracked `package.json`.
 * @returns One finding for each name two elements of a package share, for each
 * element or proof a package does not export, for each export of anything
 * else, for each exported in another form, and for each other field that
 * opens a way in. A manifest that is missing or no object is refused by other
 * rules, and has no finding here.
 */
export function checkExports(
  layers: FoundationsLayers,
  entries: readonly TrackedEntry[],
  manifests: readonly ScanFile[],
): readonly Finding[] {
  const textOf = new Map(manifests.map(({ path, content }) => [path, content]));
  const folders = readFolders(entries);
  return packageFolders(layers, folders)
    .filter(({ kind }) => holdsElements(kind))
    .flatMap(({ folder, kind }) => {
      const path = `${folder.path}/package.json`;
      const manifest = manifestObject(textOf.get(path) ?? '');
      const isTop = kind.kind === 'layer' && kind.layer === layers.names.at(-1);
      const placed = placeFolders(folders, folder.path, isTop).map((each) => ({
        place: each.place,
        path: each.folder.path.slice(folder.path.length + 1),
      }));
      const elements = placed.filter(({ place }) => place === 'element').map((each) => each.path);
      return manifest === undefined
        ? []
        : [
            ...sharedNames(elements).map((what) => nameShared(path, what)),
            ...breachesOf(manifest, exportedOf(placed)).map((what) => refused(path, what)),
            ...otherWaysIn(manifest).map((field) => secondWayIn(path, field)),
          ];
    });
}

/**
 * What a package exports: each element by its name, and each proof of a
 * capability as `./proofs/<capability>`.
 */
function exportedOf(
  placed: readonly { readonly place: string; readonly path: string }[],
): readonly Exported[] {
  const named = byName(placed.filter(({ place }) => place === 'element').map(({ path }) => path));
  return placed.flatMap(({ place, path }): readonly Exported[] => {
    if (place === 'proof') {
      const key = `./proofs/${path.slice(0, path.indexOf('/'))}`;
      return [{ key, path, called: 'the proof of its capability', isJudged: true }];
    }
    const isJudged = named.get(nameOf(path))?.length === 1;
    return place === 'element'
      ? [{ key: `./${nameOf(path)}`, path, called: 'its element', isJudged }]
      : [];
  });
}

function breachesOf(
  { exports = {} }: JsonObject,
  exported: readonly Exported[],
): readonly string[] {
  if (!isJsonObject(exports)) {
    return ['has an exports that is not an object of subpaths.'];
  }
  const breaches = exported
    .filter(({ isJudged }) => isJudged)
    .flatMap((each) => breachOf(exports, each));
  const keys = new Set(exported.map(({ key }) => key));
  for (const name in exports) {
    if (!keys.has(name)) {
      breaches.push(`exports ${name}, which is no element of the package.`);
    }
  }
  return breaches;
}

/** The form is compared whole, order and all: a resolver takes the first condition that holds. */
function breachOf(exports: JsonObject, { key, path, called }: Exported): readonly string[] {
  if (exports[key] === undefined) {
    return [`does not export ${called} ${key}.`];
  }
  const form = JSON.stringify({
    types: `./dist/${path}/index.d.ts`,
    import: `./dist/${path}/index.js`,
  });
  return JSON.stringify(exports[key]) === form ? [] : [`exports ${key} as other than ${form}.`];
}

/** The elements' paths, by their names. */
function byName(elements: readonly string[]): ReadonlyMap<string, readonly string[]> {
  const named = new Map<string, readonly string[]>();
  for (const element of elements) {
    named.set(nameOf(element), [...(named.get(nameOf(element)) ?? []), element]);
  }
  return named;
}

/** Each name that two or more elements of a package share, with their paths. */
function sharedNames(elements: readonly string[]): readonly string[] {
  const named = byName(elements);
  return [...named]
    .filter(([, paths]) => paths.length > 1)
    .map(([name, paths]) => `holds two or more elements named ${name}: ${paths.join(', ')}.`);
}

function nameShared(path: string, what: string): Finding {
  return {
    rule: 'foundations-where-an-element-sits',
    path,
    what,
    cure:
      'An element is imported by its name, so no two elements of a package share one. Rename ' +
      'one of them for what it is.',
  };
}

/**
 * The fields that open a way into a package beside its `exports`: an older
 * resolver's entries, a bundler's, the compiler's, an executable's, the
 * package's own path aliases, and what publishing puts in their place.
 */
const OTHER_WAYS_IN = [
  'main',
  'module',
  'browser',
  'types',
  'typings',
  'typesVersions',
  'bin',
  'imports',
];

/** The fields of `publishConfig` that publishing puts in place of the manifest's own. */
const PUBLISHED_WAYS_IN = ['exports', ...OTHER_WAYS_IN];

function otherWaysIn(manifest: JsonObject): readonly string[] {
  const { publishConfig } = manifest;
  const published = isJsonObject(publishConfig) ? publishConfig : {};
  return [
    ...OTHER_WAYS_IN.filter((field) => manifest[field] !== undefined),
    ...PUBLISHED_WAYS_IN.filter((field) => published[field] !== undefined).map(
      (field) => `publishConfig.${field}`,
    ),
  ];
}

function secondWayIn(path: string, field: string): Finding {
  return {
    rule: 'foundations-interface-file',
    path,
    what: `states ${field}, a way in beside its exports.`,
    cure: 'Remove it: a package is entered by its exports and by nothing else.',
  };
}

function refused(path: string, what: string): Finding {
  return {
    rule: 'foundations-interface-file',
    path,
    what,
    cure:
      "A package's exports name each of its elements, by its name, the top's the proof of each " +
      'capability that has one, as ./proofs/<capability>, and nothing else. Each joins them ' +
      'when it arrives, and leaves them when it goes.',
  };
}
