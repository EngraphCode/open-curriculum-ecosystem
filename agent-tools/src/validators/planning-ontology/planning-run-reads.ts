/**
 * Every file and folder that the run of the planning cases reads, found by asking
 * the run itself and not by a list that somebody keeps.
 *
 * @remarks Two answers are joined. esbuild follows the imports from the entry, as
 * tsx does when it runs it: a type-only import is left out, and a workspace
 * package is not followed, since the task builds those first (`^build`). Then the
 * command itself is run over a file system that writes down what is asked of it.
 * No case is judged in that run, which takes a second in place of minutes: it
 * reads everything before it judges the first case, and it is given every
 * `case.json` as empty and no list of parts, so each case ends where it starts.
 *
 * The second answer is whole only while the run opens files through
 * `src/plans/file-system.ts` alone, so a module of the run that imports `node:fs`
 * by itself is refused.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, map, ok, type Result } from '@oaknational/result';
import { typeSafeEntries, typeSafeKeys } from '@oaknational/type-helpers';
import { build } from 'esbuild';

import { nodeFileSystem, type PlanFileSystem } from '../../plans/file-system.js';
import { EXPECTATION } from '../../plans/read-case.js';
import { ALL_CASES_FOLDER, CASE_FOLDERS } from '../../plans/read-cases.js';
import { runValidateCommand } from '../../plans/validate-command.js';

const ENTRY = 'agent-tools/src/validators/planning-ontology/validate-planning-ontology.ts';
const FILE_SYSTEM = 'agent-tools/src/plans/file-system.ts';
const PARTS_FOLDER = `${ALL_CASES_FOLDER}/${CASE_FOLDERS.parts}`;

/**
 * What starts the run, before any of its own code: the script and the module type
 * in the package's manifest, and the configuration that tsx finds in the folder
 * it is started in, which is the repository's root.
 */
const LAUNCH_FILES = ['agent-tools/package.json', 'tsconfig.json', 'tsconfig.base.json'] as const;

const OPENS_FILES = /^(?:node:)?fs(?:\/promises)?$/u;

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
    const opener = typeSafeEntries(metafile.inputs).find(
      ([file, { imports }]) =>
        file !== FILE_SYSTEM && imports.some((imported) => OPENS_FILES.test(imported.path)),
    );
    return opener === undefined
      ? ok(typeSafeKeys(metafile.inputs))
      : err(
          `${opener[0]} imports node:fs, so the run may open a file that this check cannot see. Read through ${FILE_SYSTEM}.`,
        );
  } catch (error) {
    return err(
      `the imports of ${ENTRY} cannot be followed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/** The disk, with each path that is asked for written down, and no case left to judge. */
function writingDown(repoRoot: string, asked: Set<string>): PlanFileSystem {
  const note = (place: string): string => {
    const fromRoot = path.relative(repoRoot, place).split(path.sep).join('/');
    asked.add(fromRoot);
    return fromRoot;
  };
  return {
    readdir: async (folder) => {
      const isParts = note(folder) === PARTS_FOLDER;
      const entries = await nodeFileSystem.readdir(folder);
      return isParts ? [] : entries;
    },
    readFile: async (file) => {
      note(file);
      return path.basename(file) === EXPECTATION ? '' : nodeFileSystem.readFile(file);
    },
  };
}

/** Every file that the command opens, and every folder that it lists. */
async function findOpened(repoRoot: string): Promise<Result<readonly string[], string>> {
  const asked = new Set<string>();
  const { exitCode, errors } = await runValidateCommand({
    argv: [],
    cwd: repoRoot,
    fileSystem: writingDown(repoRoot, asked),
  });
  // 1 is what an unjudged case gives. With 2 the run stopped before it had read everything, and
  // the last error says why: those before it are of the unjudged cases.
  return exitCode === 2
    ? err(`the planning cases could not be read: ${errors.at(-1) ?? 'no reason given'}`)
    : ok([...asked]);
}

/** What the run of the planning cases reads, as paths from the repository's root. */
export async function findPlanningRunReads(
  repoRoot: string,
): Promise<Result<readonly string[], string>> {
  const imported = await findImported(repoRoot);
  if (!imported.ok) {
    return imported;
  }
  const opened = await findOpened(repoRoot);
  return map(opened, (places) => [...LAUNCH_FILES, ...imported.value, ...places]);
}
