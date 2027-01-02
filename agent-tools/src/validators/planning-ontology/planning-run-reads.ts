/**
 * Every file and folder that the run of the planning cases reads, found by asking
 * the run itself and not by a list that somebody keeps.
 *
 * @remarks Two answers are joined. esbuild follows the imports from the entry, as
 * tsx does when it runs it: a type-only import is left out, and a workspace
 * package is not followed, since the task builds those first (`^build`). Then the
 * command itself is run over a file system that writes down what is asked of it.
 * No case is judged in that run, which takes a second in place of a minute: it
 * reads everything before it judges the first case, and it is given every file of
 * cases with no case in it.
 *
 * The second answer is whole only while the run opens files through
 * `src/plans/file-system.ts` alone. So each import that esbuild does not follow
 * has to be on a list, and any other is refused until somebody has added it. An
 * import whose name is computed is not seen, and the lint rule
 * `@oaknational/no-dynamic-import` forbids one.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, map, ok, type Result } from '@oaknational/result';
import { typeSafeEntries, typeSafeKeys } from '@oaknational/type-helpers';
import { build } from 'esbuild';

import { CASES_FOLDER, runCasesCommand } from '../../plans/cases/cases-command.js';
import type { CommandResult } from '../../plans/command-result.js';
import { nodeFileSystem, type PlanFileSystem } from '../../plans/file-system.js';

const ENTRY = 'agent-tools/src/validators/planning-ontology/validate-planning-ontology.ts';
const FILE_SYSTEM = 'agent-tools/src/plans/file-system.ts';
/** The files of cases, each with nothing in it, by the start of their paths. */
const EMPTIED: readonly (readonly [string, string])[] = [
  [`${CASES_FOLDER}/rules/`, '{"cases":[]}'],
  [`${CASES_FOLDER}/prints.json`, '{"prints":[]}'],
];

/**
 * What starts the run, before any of its own code: the script and the module type
 * in the package's manifest, and the configuration that tsx finds in the folder
 * it is started in, which is the repository's root.
 */
const LAUNCH_FILES = ['agent-tools/package.json', 'tsconfig.json', 'tsconfig.base.json'] as const;

/**
 * The imports that are not followed. Before one is added, it must be known that it opens no file
 * but those of its own package, starts no process and loads no module that it is not handed, since
 * this check would not see it.
 */
const NOT_FOLLOWED: ReadonlySet<string> = new Set([
  '@oaknational/graph-core/data-factory',
  // This and the next of JSON-LD are given the text. They refuse each other document that it names, on the disk too.
  '@oaknational/graph-core/jsonld',
  '@oaknational/graph-core/term',
  '@oaknational/graph-ingest/front-matter',
  '@oaknational/graph-ingest/jsonld-compatible',
  '@oaknational/graph-ingest/turtle',
  '@oaknational/graph-validate',
  '@oaknational/result',
  '@oaknational/type-helpers',
  'jsonc-parser',
  'node:os',
  'node:path',
  'node:util',
  // The one file that a thread is given is the entry itself, whose imports are followed.
  'node:worker_threads',
  'yaml',
  'zod',
]);

/** The one import that opens files, for the one module that hands them to the run. */
const DISK = 'node:fs/promises';

/** The part of esbuild's account of a build that is read here: each module, with what it imports. */
type Modules = Readonly<
  Record<
    string,
    { readonly imports: readonly { readonly path: string; readonly external?: boolean }[] }
  >
>;

/** The modules of the run, or each import among them that is not followed and not allowed. */
export function modulesOf(
  modules: Modules,
  allowed: ReadonlySet<string>,
): Result<readonly string[], string> {
  const refused = typeSafeEntries(modules).flatMap(([file, { imports }]) =>
    imports
      .filter(({ external }) => external === true)
      .filter(({ path: name }) => !allowed.has(name))
      .filter(({ path: name }) => file !== FILE_SYSTEM || name !== DISK)
      .map(({ path: name }) => `${file} imports ${name}`),
  );
  return refused.length === 0
    ? ok(typeSafeKeys(modules))
    : err(
        `${refused.join('; ')}: this check cannot see what such an import opens. Read files through ${FILE_SYSTEM}. If the import opens no file but those of its own package, and starts no process, add it to NOT_FOLLOWED in planning-run-reads.ts.`,
      );
}

/** Every source file that the entry imports, directly or through others, and itself. */
async function findImported(repoRoot: string): Promise<Result<readonly string[], string>> {
  try {
    const { metafile } = await build({
      absWorkingDir: repoRoot,
      entryPoints: [ENTRY],
      bundle: true,
      write: false,
      metafile: true,
      packages: 'external',
      platform: 'node',
      format: 'esm',
      logLevel: 'silent',
    });
    return modulesOf(metafile.inputs, NOT_FOLLOWED);
  } catch (error) {
    return err(
      `the imports of ${ENTRY} cannot be followed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/** The file system, with each path that is asked for written down, and no case left to judge. */
function writingDown(
  repoRoot: string,
  fileSystem: PlanFileSystem,
  asked: Set<string>,
): PlanFileSystem {
  const note = (place: string): string => {
    const fromRoot = path.relative(repoRoot, place).split(path.sep).join('/');
    asked.add(fromRoot);
    return fromRoot;
  };
  return {
    readdir: async (folder) => {
      note(folder);
      return fileSystem.readdir(folder);
    },
    readFile: async (file) => {
      const place = note(file);
      const emptied = EMPTIED.find(([start]) => place.startsWith(start));
      return emptied === undefined
        ? fileSystem.readFile(file)
        : new TextEncoder().encode(emptied[1]);
    },
  };
}

/** The places that a run asked for, or why they are not all that it reads. */
export function placesOf(
  { exitCode, errors }: CommandResult,
  asked: ReadonlySet<string>,
): Result<readonly string[], string> {
  // 1 is what the want of any case gives. With 2 the run stopped before it had read everything.
  if (exitCode === 2) {
    return err(`the planning cases could not be read: ${errors.at(-1) ?? 'no reason given'}`);
  }
  return asked.size === 0
    ? err(
        'the run of the planning cases asked its file system for no file, so what it reads is unknown',
      )
    : ok([...asked]);
}

/** Every file that the command opens through its file system, and every folder that it lists. */
export async function findOpened(
  repoRoot: string,
  fileSystem: PlanFileSystem,
): Promise<Result<readonly string[], string>> {
  const asked = new Set<string>();
  const result = await runCasesCommand({
    argv: [],
    cwd: repoRoot,
    fileSystem: writingDown(repoRoot, fileSystem, asked),
  });
  return placesOf(result, asked);
}

/** What the run of the planning cases reads, as paths from the repository's root. */
export async function findPlanningRunReads(
  repoRoot: string,
): Promise<Result<readonly string[], string>> {
  const imported = await findImported(repoRoot);
  if (!imported.ok) {
    return imported;
  }
  const opened = await findOpened(repoRoot, nodeFileSystem);
  return map(opened, (places) => [...LAUNCH_FILES, ...imported.value, ...places]);
}
