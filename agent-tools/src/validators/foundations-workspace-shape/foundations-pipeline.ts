/**
 * The rule that every package of the foundations that holds elements is built,
 * checked, tested and mutated as every other is: its scripts, the `tsup`
 * settings beside its entry, and its test, mutation and compiler
 * configurations are one text each.
 *
 * @remarks
 * Pure: the list of layers, the tracked entries, the manifests and the
 * configurations are handed in. The texts, in `foundations-pipeline-texts.ts`,
 * are those of `parts`, the first package; a package that changed one would
 * drop or loosen a gate and stay green.
 *
 * @packageDocumentation
 */

import { isJsonObject, type JsonObject } from '../../core/json.js';
import { type TrackedEntry } from '../../core/tracked-entries.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding } from './foundations-findings.js';
import { holdsElements, packageFolders, readFolders, type Folder } from './foundations-folders.js';
import { type FoundationsLayers } from './foundations-layers.js';
import { manifestObject } from './foundations-manifest-reading.js';
import { BUNDLE_SETTINGS, ONE_TEXTS, SCRIPTS, type OneText } from './foundations-pipeline-texts.js';

/** The files at a package's root that are one text in every package. */
export const ONE_TEXT_FILES: readonly string[] = ONE_TEXTS.map(({ file }) => file);

/**
 * Judge how each package that holds elements is built, checked, tested and mutated.
 *
 * @param layers - The list of layers.
 * @param entries - Every tracked entry.
 * @param manifests - Every tracked `package.json`.
 * @param configurations - The tracked configurations at each package's root.
 * @returns For each such package, one finding for each script that is not its
 * one text, one for `tsup` settings other than every package has, and one for
 * each configuration that is missing or another text.
 */
export function checkPipeline(
  layers: FoundationsLayers,
  entries: readonly TrackedEntry[],
  manifests: readonly ScanFile[],
  configurations: readonly ScanFile[],
): readonly Finding[] {
  const textOf = new Map(
    [...manifests, ...configurations].map(({ path, content }) => [path, content]),
  );
  return packageFolders(layers, readFolders(entries))
    .filter(({ kind }) => holdsElements(kind))
    .flatMap(({ folder }) => [
      ...checkManifest(folder, textOf),
      ...ONE_TEXTS.flatMap((one) => checkOneText(folder, one, textOf)),
    ]);
}

function checkManifest(
  { path: folder }: Folder,
  textOf: ReadonlyMap<string, string>,
): readonly Finding[] {
  const path = `${folder}/package.json`;
  const manifest = manifestObject(textOf.get(path) ?? '');
  if (manifest === undefined) {
    return [];
  }
  return [...checkScripts(path, manifest), ...checkBundle(path, manifest)];
}

function checkScripts(path: string, manifest: JsonObject): readonly Finding[] {
  const scripts = isJsonObject(manifest.scripts) ? manifest.scripts : {};
  return SCRIPTS.filter(({ name, text }) => scripts[name] !== text).map(({ name, text }) => ({
    rule: 'foundations-one-configuration' as const,
    path,
    what: `has a ${name} script that is not "${text}".`,
    cure: `Set the ${name} script to "${text}": the root pipeline runs it on every package alike.`,
  }));
}

/** The `tsup` block's settings beside its entry, in the order every package has them. */
const SETTINGS = JSON.stringify(BUNDLE_SETTINGS);

function checkBundle(path: string, manifest: JsonObject): readonly Finding[] {
  const bundle = manifest.tsup;
  if (isJsonObject(bundle) && settingsOf(bundle) === SETTINGS) {
    return [];
  }
  return [
    {
      rule: 'foundations-one-configuration',
      path,
      what: 'has tsup settings, beside its entry, other than every package has.',
      cure:
        `Set the tsup block to its entry and ${SETTINGS}, as packages/foundations/parts has ` +
        'it: every package is built alike.',
    },
  ];
}

/** The block's settings beside its entry, in their written order, written as JSON. */
function settingsOf(bundle: JsonObject): string {
  const pairs: string[] = [];
  for (const key in bundle) {
    if (key !== 'entry') {
      pairs.push(`${JSON.stringify(key)}:${JSON.stringify(bundle[key])}`);
    }
  }
  return `{${pairs.join(',')}}`;
}

function checkOneText(
  { path: folder }: Folder,
  { file, text, holds }: OneText,
  textOf: ReadonlyMap<string, string>,
): readonly Finding[] {
  const path = `${folder}/${file}`;
  const found = textOf.get(path);
  if (found === text) {
    return [];
  }
  return [
    {
      rule: 'foundations-one-configuration',
      path,
      what: found === undefined ? 'is not tracked.' : 'is not the one text every package has.',
      cure: `Write the one ${file}, to the byte, as packages/foundations/parts has it: in every package, ${holds}.`,
    },
  ];
}
