/**
 * The policy over the means pnpm has to change what a manifest installs. An
 * override changes what a name installs in every manifest at once, so one that
 * names a package of the foundations, or puts another package behind the name
 * of one of their tools, would pass every rule that reads a manifest; so would
 * an entry of `packageExtensions` that gives a package of the foundations a
 * dependency, and a pnpmfile, whose code may change any manifest as it is read.
 *
 * @remarks
 * Pure: the text of the workspace file and the tracked entries are handed in.
 *
 * The workspace file is the one place an override takes effect. Tried on pnpm
 * 12.17.0: it ignores `pnpm.overrides` in the root `package.json`, with a
 * warning, and `resolutions` and `overrides` there without one.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { parse } from 'yaml';

import { isJsonObject, type JsonObject } from '../../core/json.js';
import { type TrackedEntry } from '../../core/tracked-entries.js';

import { type Finding } from './foundations-findings.js';
import { FOUNDATIONS_FOLDER, isFoundationsName } from './foundations-layers.js';
import { isVersionOrRange } from './foundations-manifest-reading.js';
import { type FoundationsTools } from './foundations-tools.js';

/** The file that holds the repository's overrides, from its root. */
export const WORKSPACE_PATH = 'pnpm-workspace.yaml';

/** A scoped package's name, wherever one stands in an override's key or specifier. */
const SCOPED_NAME = /@[\w.-]+\/[\w.-]+/gu;

/** A pnpmfile, by the names pnpm looks for, wherever one is tracked. */
const PNPMFILE = /(?:^|\/)\.?pnpmfile\.[cm]?js$/u;

/** The settings of the workspace file that name a pnpmfile for pnpm to run. */
const PNPMFILE_SETTINGS = ['pnpmfile', 'globalPnpmfile'];

/** The protocol that may open a path. */
const PATH_PROTOCOL = /^[a-z]+:/u;

/** One override: what it applies to, and what it installs there. */
interface Override {
  readonly name: string;
  readonly specifier: string;
}

/**
 * Refuse each override that names a package of the foundations or a folder of
 * theirs, and each that puts another package behind the name of one of their
 * tools; each entry of `packageExtensions` that names a package of theirs; and
 * every pnpmfile, tracked or named in a setting. An override of anything else
 * may install what it likes.
 *
 * @param workspace - The text of the workspace file.
 * @param tools - The closed list of tools.
 * @param entries - Every tracked entry.
 * @returns One finding for each such override, extension, setting and file; or,
 * beside those of tracked files, one alone for a workspace file that cannot be
 * read.
 */
export function checkOverrides(
  workspace: string,
  tools: FoundationsTools,
  entries: readonly TrackedEntry[],
): readonly Finding[] {
  const tracked = entries
    .filter(({ path }) => PNPMFILE.test(path))
    .map(({ path }) => pnpmfile(path));
  const file = readWorkspace(workspace);
  if (!file.ok) {
    return [unreadable(file.error), ...tracked];
  }
  const overrides = readOverrides(file.value);
  if (!overrides.ok) {
    return [unreadable(overrides.error), ...tracked];
  }
  return [
    ...overrides.value.flatMap((override) => {
      if (namesAFoundation(override)) {
        return [overridden(override)];
      }
      return replacesATool(override, tools) ? [toolReplaced(override)] : [];
    }),
    ...extensionsOfAFoundation(file.value).map(extended),
    ...PNPMFILE_SETTINGS.filter((setting) => file.value[setting] !== undefined).map(
      pnpmfileSetting,
    ),
    ...tracked,
  ];
}

function readWorkspace(workspace: string): Result<JsonObject, string> {
  const file = parseYaml(workspace);
  if (!file.ok) {
    return file;
  }
  return isJsonObject(file.value) ? ok(file.value) : err('The file is not a mapping');
}

function readOverrides(file: JsonObject): Result<readonly Override[], string> {
  const overrides = file.overrides === undefined ? {} : file.overrides;
  if (!isJsonObject(overrides)) {
    return err('The overrides are not a mapping');
  }
  const read: Override[] = [];
  for (const name in overrides) {
    const specifier = overrides[name];
    if (typeof specifier !== 'string') {
      return err(`The override of ${name} is not a string`);
    }
    read.push({ name, specifier });
  }
  return ok(read);
}

/** The keys of `packageExtensions` that name a package of the foundations; a map of another shape names any. */
function extensionsOfAFoundation(file: JsonObject): readonly string[] {
  const { packageExtensions } = file;
  if (packageExtensions === undefined) {
    return [];
  }
  if (!isJsonObject(packageExtensions)) {
    return [JSON.stringify(packageExtensions)];
  }
  const keys: string[] = [];
  for (const key in packageExtensions) {
    if ((key.match(SCOPED_NAME) ?? []).some(isFoundationsName)) {
      keys.push(key);
    }
  }
  return keys;
}

/** The parser's reason is its message's first line; the lines after it quote the file. */
function parseYaml(text: string): Result<unknown, string> {
  try {
    const value: unknown = parse(text);
    return ok(value);
  } catch (error) {
    const [reason] = (error instanceof Error ? error.message : String(error)).split(/:?\n/u);
    return err(`The file is not YAML: ${reason}`);
  }
}

function namesAFoundation({ name, specifier }: Override): boolean {
  const names = `${name} ${specifier}`.match(SCOPED_NAME) ?? [];
  return names.some(isFoundationsName) || leadsToTheFoundations(specifier);
}

/** Whether a path is the foundations' folder or lies in it, however the path is written. */
function leadsToTheFoundations(specifier: string): boolean {
  const normal = path.posix.normalize(specifier.replace(PATH_PROTOCOL, ''));
  return `/${normal}/`.includes(`/${FOUNDATIONS_FOLDER}/`);
}

/**
 * Whether an override installs something else by the name of a tool. A `$` takes
 * the version the root manifest lists, so the package stays the one named. An
 * override for one dependent alone (`a>b`) leaves what the foundations list.
 */
function replacesATool({ name, specifier }: Override, tools: FoundationsTools): boolean {
  const overriddenName = withoutVersion(name);
  const isTool = tools.every.includes(overriddenName) || tools.testSupport.includes(overriddenName);
  return isTool && !isVersionOrRange(specifier) && !specifier.startsWith('$');
}

/** A name less the version that may follow it; an `@` that opens the name is its scope's. */
function withoutVersion(name: string): string {
  const version = name.indexOf('@', 1);
  return version === -1 ? name : name.slice(0, version);
}

function overridden({ name, specifier }: Override): Finding {
  return {
    rule: 'foundations-read-whole',
    path: WORKSPACE_PATH,
    what:
      `overrides ${name} with ${specifier}, so the package a manifest lists by name may not be ` +
      'the one installed.',
    cure: 'Remove the override: a package of the foundations is installed as the manifests list it.',
  };
}

function toolReplaced({ name, specifier }: Override): Finding {
  return {
    rule: 'foundations-read-whole',
    path: WORKSPACE_PATH,
    what:
      `overrides ${name} with ${specifier}, so the tool the foundations list by that name may ` +
      'not be the one installed.',
    cure: 'Override a tool of the foundations with a version or a range, or remove the override.',
  };
}

function extended(key: string): Finding {
  return {
    rule: 'foundations-read-whole',
    path: WORKSPACE_PATH,
    what: `extends ${key} in packageExtensions, which gives it what its manifest does not list.`,
    cure: 'Remove the entry: a package of the foundations has what its manifest lists, and no more.',
  };
}

function pnpmfileSetting(setting: string): Finding {
  return {
    rule: 'foundations-read-whole',
    path: WORKSPACE_PATH,
    what: `sets ${setting}, so code may change any manifest as pnpm reads it.`,
    cure: 'Remove the setting: what a manifest lists is what is installed.',
  };
}

function pnpmfile(path: string): Finding {
  return {
    rule: 'foundations-read-whole',
    path,
    what: 'is a pnpmfile, whose code may change any manifest as pnpm reads it.',
    cure: 'Remove the file: what a manifest lists is what is installed.',
  };
}

function unreadable(reason: string): Finding {
  return {
    rule: 'foundations-read-whole',
    path: WORKSPACE_PATH,
    what: `could not be read, so its overrides and extensions could not be checked. ${reason}.`,
    cure: 'Mend the file so that it can be read.',
  };
}
