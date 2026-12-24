/**
 * Whether the `inputs` of one turbo task name every file that its run reads.
 *
 * @remarks A file that a cached task reads and its `inputs` do not name can
 * change without the task running again, so a stale pass is replayed. Pure: the
 * text of turbo.json, the reads and the tracked files are handed in. The
 * patterns mean what the pinned matcher of `turbo-glob.ts` says, and one that it
 * does not support is refused. `$TURBO_DEFAULT$` is such a one: a list that is
 * held complete has no use for it.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { collect, err, map, ok, type Result } from '@oaknational/result';
import { parse, printParseErrorCode, type ParseError } from 'jsonc-parser';
import { z } from 'zod';

import {
  compileTurboGlob,
  isTrackedDirectoryPrefix,
  normaliseTurboPathSpelling,
} from './turbo-glob.js';

const TURBO_ROOT_PREFIX = '$TURBO_ROOT$/';

const TurboTasksSchema = z.object({
  tasks: z.record(z.string(), z.object({ inputs: z.array(z.string()).optional() })),
});

/** One task of turbo.json, by its full name, and the folder of its package from the repository's root. */
export interface PackageTask {
  readonly name: string;
  readonly packageFolder: string;
}

type FileTest = (file: string) => boolean;

/** One entry of `inputs`: whether it takes files out, and which files it names. */
interface InputPattern {
  readonly takesOut: boolean;
  readonly names: FileTest;
}

function readInputs(turboJsonText: string, task: string): Result<readonly string[], string> {
  const errors: ParseError[] = [];
  const json: unknown = parse(turboJsonText, errors, { allowTrailingComma: true });
  const [first] = errors;
  if (first !== undefined) {
    return err(`turbo.json is no JSONC: ${printParseErrorCode(first.error)}`);
  }
  const turbo = TurboTasksSchema.safeParse(json);
  const inputs = turbo.success ? turbo.data.tasks[task]?.inputs : undefined;
  return inputs === undefined ? err(`turbo.json has no inputs for the task ${task}`) : ok(inputs);
}

/** Read one entry as a pattern over paths from the repository's root. */
function readPattern(entry: string, packageFolder: string): Result<InputPattern, string> {
  const takesOut = entry.startsWith('!');
  const pattern = takesOut ? entry.slice(1) : entry;
  const fromRoot = pattern.startsWith(TURBO_ROOT_PREFIX)
    ? pattern.slice(TURBO_ROOT_PREFIX.length)
    : path.posix.join(packageFolder, pattern);
  const spelling = normaliseTurboPathSpelling(fromRoot);
  if (spelling.kind === 'escapes-root') {
    return err(`the input '${entry}' leaves the repository`);
  }
  if (spelling.value.includes('$')) {
    return err(`the input '${entry}' holds a macro that this check does not read`);
  }
  const compiled = compileTurboGlob(spelling.value);
  if (compiled.kind === 'unsupported') {
    return err(`the input '${entry}': ${compiled.reason}`);
  }
  const { value } = spelling;
  // An entry that names a folder stands for every file under it, as turbo reads it.
  return ok({
    takesOut,
    names: (file) => compiled.regex.test(file) || isTrackedDirectoryPrefix(value, [file]),
  });
}

/** The files that a read depends on: the file itself, or every tracked file under a folder. */
function filesOf(read: string, trackedFiles: readonly string[]): readonly string[] {
  const under = trackedFiles.filter((file) => file.startsWith(`${read}/`));
  return under.length === 0 ? [read] : under;
}

/**
 * Every file that the run reads and the task's `inputs` do not name.
 *
 * @param input - The text of turbo.json; the task; what its run reads, each a
 *   file or a folder that it lists; and every tracked file. Each path is from the
 *   repository's root, with `/` between its parts.
 * @returns The files, sorted, each once; or why the inputs could not be read.
 */
export function findUnnamedReads(input: {
  readonly turboJsonText: string;
  readonly task: PackageTask;
  readonly reads: readonly string[];
  readonly trackedFiles: readonly string[];
}): Result<readonly string[], string> {
  const { turboJsonText, task, reads, trackedFiles } = input;
  const inputs = readInputs(turboJsonText, task.name);
  if (!inputs.ok) {
    return inputs;
  }
  const patterns = collect(inputs.value.map((entry) => readPattern(entry, task.packageFolder)));
  return map(patterns, (all) => {
    // turbo takes files out after it has put files in, wherever the entry stands.
    const isNamed: FileTest = (file) =>
      all.some(({ takesOut, names }) => !takesOut && names(file)) &&
      !all.some(({ takesOut, names }) => takesOut && names(file));
    const files = new Set(reads.flatMap((read) => filesOf(read, trackedFiles)));
    return [...files].filter((file) => !isNamed(file)).toSorted((a, b) => (a < b ? -1 : 1));
  });
}
