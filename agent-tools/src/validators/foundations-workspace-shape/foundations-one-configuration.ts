/**
 * The rule that every package of the foundations is linted by one
 * configuration: the same file in each, run by the same script, with no other
 * beside it and nothing tracked where it does not look.
 *
 * @remarks
 * Pure: the list of layers, the tracked entries, the manifests and the
 * configurations are handed in.
 *
 * @packageDocumentation
 */

import { isJsonObject } from '../../core/json.js';
import { type TrackedEntry } from '../../core/tracked-entries.js';
import { type ScanFile } from '../../core/tracked-file-scan.js';

import { type Finding } from './foundations-findings.js';
import {
  INSTALLED,
  packageFolders,
  readFolders,
  WRITTEN_BY_TOOLS,
  type Folder,
  type Folders,
} from './foundations-folders.js';
import { type FoundationsLayers } from './foundations-layers.js';
import { manifestObject } from './foundations-manifest-reading.js';

/** The file that holds a package's lint configuration, at the package's root. */
export const CONFIGURATION_FILE = 'eslint.config.ts';

/** The whole text of that file, the same in every package. */
const CONFIGURATION = `import { createFoundationsWorkspaceConfig } from '@oaknational/eslint-plugin-standards';

export default createFoundationsWorkspaceConfig({ dir: import.meta.dirname });
`;

/** The one `lint` script: a warning fails it, and it reads the whole package. */
const LINT_SCRIPT = 'eslint --max-warnings 0 .';

/** Any file ESLint takes for a configuration, of this form or the one before it. */
const ESLINT_CONFIGURATION = /^(?:eslint\.config\.|\.eslintrc)/u;

/** How each breach is mended. */
const CURES = {
  missing:
    'Track the one configuration, to the byte, as the README gives it: every package is linted ' +
    'alike.',
  another:
    'Write the one configuration, to the byte, as the README gives it, and nothing beside it.',
  second:
    "Delete it: ESLint takes a file's configuration from the folder nearest to it, so a second " +
    'one changes how that folder is linted.',
  script: `Set the lint script to "${LINT_SCRIPT}": a warning fails it, and it reads the whole package.`,
  ignored:
    'Untrack what is there: a build or a tool writes it, and the lint never reads it. An element ' +
    'with that name is renamed.',
} as const;

/**
 * Judge how each package of the foundations is linted.
 *
 * @param layers - The list of layers.
 * @param entries - Every tracked entry.
 * @param manifests - Every tracked `package.json`.
 * @param configurations - The tracked {@link CONFIGURATION_FILE} of each package.
 * @returns In each package the list names, one finding for a configuration that
 * is missing or another text, for each further configuration, for another
 * `lint` script, and for each ignored folder that holds a tracked file.
 */
export function checkOneConfiguration(
  layers: FoundationsLayers,
  entries: readonly TrackedEntry[],
  manifests: readonly ScanFile[],
  configurations: readonly ScanFile[],
): readonly Finding[] {
  const textOf = new Map(
    [...manifests, ...configurations].map(({ path, content }) => [path, content]),
  );
  const folders = readFolders(entries);
  return packageFolders(layers, folders)
    .filter(({ kind }) => kind.kind !== 'unlisted-folder')
    .flatMap(({ folder }) => [
      ...checkConfiguration(folder, textOf),
      ...furtherConfigurations(folder, entries),
      ...checkLintScript(folder, textOf),
      ...trackedWhereIgnored(folder, folders),
    ]);
}

function checkConfiguration(
  { path: folder }: Folder,
  textOf: ReadonlyMap<string, string>,
): readonly Finding[] {
  const path = `${folder}/${CONFIGURATION_FILE}`;
  const text = textOf.get(path);
  if (text === CONFIGURATION) {
    return [];
  }
  return text === undefined
    ? [refused(path, 'is not tracked.', CURES.missing)]
    : [refused(path, 'is not the one text every package has.', CURES.another)];
}

function furtherConfigurations(
  { path: folder }: Folder,
  entries: readonly TrackedEntry[],
): readonly Finding[] {
  return entries
    .map(({ path }) => path)
    .filter((path) => path.startsWith(`${folder}/`) && path !== `${folder}/${CONFIGURATION_FILE}`)
    .filter((path) => ESLINT_CONFIGURATION.test(path.slice(path.lastIndexOf('/') + 1)))
    .map((path) => refused(path, 'is a second lint configuration.', CURES.second));
}

function checkLintScript(
  { path: folder }: Folder,
  textOf: ReadonlyMap<string, string>,
): readonly Finding[] {
  const path = `${folder}/package.json`;
  const manifest = manifestObject(textOf.get(path) ?? '');
  if (manifest === undefined) {
    return [];
  }
  const { scripts } = manifest;
  const isTheOne = isJsonObject(scripts) && scripts.lint === LINT_SCRIPT;
  return isTheOne
    ? []
    : [refused(path, `has a lint script that is not "${LINT_SCRIPT}".`, CURES.script)];
}

/** The lint ignores what tools write at a package's root, and what is installed at any depth. */
function trackedWhereIgnored(root: Folder, folders: Folders): readonly Finding[] {
  const atTheRoot = root.folders
    .filter((name) => WRITTEN_BY_TOOLS.has(name))
    .map((name) => `${root.path}/${name}`);
  const installed = [...folders.keys()].filter(
    (path) => path.startsWith(`${root.path}/`) && path.endsWith(`/${INSTALLED}`),
  );
  return [...new Set([...atTheRoot, ...installed])].map((path) =>
    refused(path, 'is a folder the lint ignores, and holds a tracked file.', CURES.ignored),
  );
}

function refused(path: string, what: string, cure: string): Finding {
  return { rule: 'foundations-one-configuration', path, what, cure };
}
