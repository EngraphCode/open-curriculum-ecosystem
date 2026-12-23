/**
 * Everything that a run of the cases is made of, from its files: the cases, one
 * by one, and what the run is held to.
 *
 * @packageDocumentation
 */

import { collect, err, map, ok, type Result } from '@oaknational/result';

import type { CommandInput, CouldNotRunError } from './command-result.js';
import { readLists, type ProofList } from './lists.js';
import { expandParts } from './parts.js';
import type { CaseFiles } from './read-case.js';
import { readBase, readCases } from './read-cases.js';
import { readListFiles } from './read-lists.js';
import type { PlanSet } from './read-roots.js';

/** The cases of one run, the plans they are laid over, and what the run is held to. */
interface CaseSet {
  readonly base: PlanSet;
  readonly cases: readonly CaseFiles[];
  /** What must be proved, and the files that say it. Nothing for a run of the cases asked for. */
  readonly held?: { readonly list: ProofList; readonly files: readonly string[] };
}

/** Add the parts and the lists to the cases that have a folder. */
async function withLists(
  { base, cases }: CaseSet,
  { cwd, fileSystem }: Pick<CommandInput, 'cwd' | 'fileSystem'>,
): Promise<Result<CaseSet, CouldNotRunError>> {
  const files = await readListFiles(cwd, fileSystem);
  if (!files.ok) {
    return files;
  }
  const parts = collect(files.value.parts.map((file) => expandParts(file, base)));
  if (!parts.ok) {
    return err({ name: 'bad-parts', message: parts.error.message, cause: parts.error });
  }
  const list = readLists(files.value.lists);
  if (!list.ok) {
    return err({ name: 'bad-list', message: list.error.message, cause: list.error });
  }
  const names = files.value.lists.map(({ path }) => path);
  return ok({
    base,
    cases: [...cases, ...parts.value.flat()],
    held: { list: list.value, files: names },
  });
}

/**
 * Read the cases that are asked for, or every case with every part and the lists,
 * which hold no smaller run.
 */
export async function readCaseSet(
  input: Pick<CommandInput, 'cwd' | 'fileSystem'>,
  asked: readonly string[] | undefined,
): Promise<Result<CaseSet, CouldNotRunError>> {
  const cases = await readCases(input.cwd, input.fileSystem, asked);
  if (!cases.ok) {
    return cases;
  }
  const base = await readBase(input.cwd, input.fileSystem);
  const own = map(base, (plans) => ({ base: plans, cases: cases.value }));
  return own.ok && asked === undefined ? withLists(own.value, input) : own;
}
