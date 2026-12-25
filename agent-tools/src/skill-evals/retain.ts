import { basename, dirname, posix } from 'node:path';

import { collect, err, ok, type Result } from '@oaknational/result';

import {
  finalAnswerOf,
  planEvidenceCopies,
  scrubMachinePaths,
  type EvidenceCopy,
  type PathReplacement,
  type RunnerResult,
} from './evidence.js';
import { writtenFileName } from './graders.js';
import type { WrittenFile } from './manifest.js';
import type { DeclaredWrites } from './project.js';
import type { SkillEvalsSeams } from './seams.js';

/**
 * What a suite's runs leave in the evidence directory: each run's trace, its
 * final answer and the files its case was to write, every machine-local path
 * scrubbed, the runner's own folder removed once they are copied.
 *
 * @packageDocumentation
 */

/** Where evidence is kept, and what it is kept with. */
interface Retention {
  readonly seams: SkillEvalsSeams;
  readonly outDir: string;
  readonly replacements: readonly PathReplacement[];
  readonly writes: DeclaredWrites;
}

/** The runner's scaffold root for a trace at `<root>/out/trace.jsonl`, or undefined when the path is not that shape. */
function scaffoldRootOf(tracePath: string): string | undefined {
  const root = dirname(dirname(tracePath));
  return basename(root).startsWith('e-') && basename(dirname(tracePath)) === 'out'
    ? root
    : undefined;
}

/** Write one text into the evidence directory, scrubbed, after an `opening` of our own, if any. */
function keep(input: Retention, target: string, text: string, opening = ''): Result<void, Error> {
  const scrubbed = scrubMachinePaths(text, input.replacements);
  return input.seams.writeText(posix.join(input.outDir, target), `${opening}${scrubbed}`, false);
}

/** Keep one run's trace and final answer. */
function retainTrace(input: Retention, copy: EvidenceCopy): Result<void, Error> {
  const trace = input.seams.readText(copy.tracePath);
  if (!trace.ok) {
    return trace;
  }
  if (trace.value === undefined) {
    return err(new Error(`the runner named a trace that is absent: ${copy.tracePath}`));
  }
  const kept = keep(input, copy.traceTarget, trace.value);
  return kept.ok ? keep(input, copy.answerTarget, `${finalAnswerOf(trace.value)}\n`) : kept;
}

/** One file a case was to write: the path it declares, and the name its copy is kept under. */
interface DeclaredFile {
  readonly path: string;
  readonly target: string;
}

/**
 * The declared files with the names they are kept under. A copy never takes
 * its declared path, which an ignore rule or a check that goes by the file's
 * name could match: it is named as its judges are, and is plain text (its
 * first line too: see {@link openingOf}).
 */
function declaredFiles(copy: EvidenceCopy, paths: readonly string[]): readonly DeclaredFile[] {
  return paths.map((path, index) => ({
    path,
    target: posix.join(copy.filesTarget, `${writtenFileName(index + 1)}.txt`),
  }));
}

/**
 * The two lines a kept copy opens with: the path the case declares, and an
 * empty line. They say what the copy is, and they keep a script's shebang off
 * the first line, by which a check would take an agent's answer for one of
 * the repository's own scripts. The judges read the agent's own file, never
 * this copy.
 */
function openingOf(path: string): string {
  return `The file \`${path}\` as this run left it:\n\n`;
}

/** Keep one declared file when the agent left it, and say where; a file it did not leave is recorded as not kept. */
function retainFile(
  input: Retention,
  copy: EvidenceCopy,
  workspace: string,
  { path, target }: DeclaredFile,
  present: boolean,
): Result<WrittenFile, Error> {
  const place = { caseName: copy.caseName, arm: copy.arm, run: copy.run, path };
  const text = present ? input.seams.readText(posix.join(workspace, path)) : ok(undefined);
  if (!text.ok) {
    return text;
  }
  if (text.value === undefined) {
    return ok({ ...place, kept: null });
  }
  const kept = keep(input, target, text.value, openingOf(path));
  return kept.ok ? ok({ ...place, kept: target }) : kept;
}

/**
 * Keep the files one run was to write. The agent's working directory is
 * listed first, and the listing refuses a symlink anywhere in it, so no
 * declared path is read through one.
 */
function retainWrites(
  input: Retention,
  copy: EvidenceCopy,
  root: string | undefined,
): Result<readonly WrittenFile[], Error> {
  const paths = input.writes.get(copy.caseName) ?? [];
  if (paths.length === 0) {
    return ok([]);
  }
  if (root === undefined) {
    return err(new Error(`the files of ${copy.caseName} cannot be found from ${copy.tracePath}`));
  }
  const opened = input.seams.openSealed(root);
  if (!opened.ok) {
    return opened;
  }
  const workspace = posix.join(root, 'sealed', 'home', 'cwd');
  const listed = input.seams.listFiles(workspace);
  return listed.ok
    ? collect(
        declaredFiles(copy, paths).map((file) =>
          retainFile(input, copy, workspace, file, listed.value.includes(file.path)),
        ),
      )
    : listed;
}

/** Keep one run's evidence, then remove the runner's folder for it. */
function retainOne(input: Retention, copy: EvidenceCopy): Result<readonly WrittenFile[], Error> {
  const trace = retainTrace(input, copy);
  if (!trace.ok) {
    return trace;
  }
  const root = scaffoldRootOf(copy.tracePath);
  const written = retainWrites(input, copy, root);
  if (!written.ok || root === undefined) {
    return written;
  }
  const removed = input.seams.removeDir(root);
  return removed.ok ? written : removed;
}

/** Keep every run's evidence, removing each runner scaffold once it is copied, and say which declared files were kept. */
export function retainEvidence(
  input: Retention,
  result: RunnerResult,
): Result<readonly WrittenFile[], Error> {
  const written: WrittenFile[] = [];
  for (const copy of planEvidenceCopies(result)) {
    const retained = retainOne(input, copy);
    if (!retained.ok) {
      return retained;
    }
    written.push(...retained.value);
  }
  return ok(written);
}
