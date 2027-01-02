/**
 * The cases of the form of a usage event: each is a folder that holds one event
 * and `case.json`, which says whether the event passes or which rule it breaks.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import {
  LEFT_BY_MACOS,
  type ReadingFileSystem,
  type ReadError,
  type TextFile,
} from '../../core/read-files.js';
import { readTree } from '../../core/read-tree.js';
import { readJson } from '../../core/read-json.js';
import { ONTOLOGY_FOLDER } from '../../usage-events/event-ontology.js';
import { RULES, type RuleName } from '../../usage-events/types.js';

const CASES_FOLDER = `${ONTOLOGY_FOLDER}/cases/form`;

/** Only the first broken rule is reported, so a case names one. */
const EXPECTATION = z.union([
  z.strictObject({ passes: z.literal(true) }),
  z.strictObject({ breaks: z.tuple([z.enum(RULES)]) }),
]);

/** An event, by its path from the folder of its case, and what has to be said of it. */
export interface EventCase {
  readonly name: string;
  readonly event: TextFile;
  /** The rule that it breaks. Nothing, for an event that passes. */
  readonly breaks: RuleName | undefined;
}

/** The cases, and what is wrong with a folder that is none, each as one line. */
export interface Cases {
  readonly cases: readonly EventCase[];
  readonly faults: readonly string[];
}

/** One folder of `cases/form/`, as a case or as the line that says why it is none. */
function toCase(name: string, files: readonly TextFile[]): EventCase | string {
  const said = files.find((file) => file.path === 'case.json');
  const [event, ...others] = files.filter((file) => file !== said);
  if (said === undefined || event === undefined || others.length > 0) {
    return `${name}: a case holds case.json and one event`;
  }
  if (event.path.split('/').length !== 2) {
    return `${name}: the event stands in a folder with the name of its day`;
  }
  const expected = readJson(`${name}/case.json`, said.text, EXPECTATION);
  if (!expected.ok) {
    return expected.error.message;
  }
  return { name, event, breaks: 'breaks' in expected.value ? expected.value.breaks[0] : undefined };
}

/** The files of one folder, each by its path from there. */
function filesUnder(files: readonly TextFile[], folder: string): readonly TextFile[] {
  return files
    .filter((file) => file.path.startsWith(`${folder}/`))
    .map(({ path: whole, text }) => ({ path: whole.slice(folder.length + 1), text }));
}

/** Read every case of the repository at `cwd`. */
export async function readCases(
  cwd: string,
  fileSystem: ReadingFileSystem,
): Promise<Result<Cases, ReadError>> {
  const files = await readTree(
    fileSystem,
    path.join(cwd, CASES_FOLDER),
    (name) => name.endsWith('.json'),
    (name) =>
      name === LEFT_BY_MACOS ? undefined : 'is no part of a case: each file ends in .json.',
  );
  if (!files.ok) {
    return files;
  }
  const names = new Set(files.value.map((file) => file.path.split('/')[0] ?? ''));
  const read = [...names].map((name) => toCase(name, filesUnder(files.value, name)));
  return ok({
    cases: read.filter((one) => typeof one !== 'string'),
    faults: read.filter((one) => typeof one === 'string'),
  });
}
