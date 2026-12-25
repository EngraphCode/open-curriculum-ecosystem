/**
 * Write the final fix-ledger of a restatement audit from its META stage checkpoint.
 *
 * @remarks
 * Reads the meta stage's own `MetaResult` checkpoint JSON (re-validated with
 * `parseMetaResult`: the Node-side boundary re-parses everything it reads back), then
 * writes `fix-ledger.v1.json` + `fix-ledger.v1.md` as `render-ledger.ts` renders them,
 * each put in place whole (`collaboration-state/atomic-file.ts`). It is built over ports,
 * so it is proved in memory; `render-ledger-cli.ts` binds them to the process's own.
 *
 * @packageDocumentation
 */

import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { atomicTextWriter, type AtomicFileSystem } from '../collaboration-state/atomic-file.js';
import {
  resolveReadPathWithinRepo,
  resolveWriteTargetWithinRepo,
  type PathProbe,
} from '../core/flag-path-resolve.js';
import type { SyncFileSystem } from '../core/sync-file-system.js';
import type { LedgerRow } from './ledger-rows.js';
import { renderLedgerJson, renderLedgerMarkdown } from './render-ledger.js';
import { parseMetaResult } from './workflows/stage-io.js';

/** The two paths the command is given, relative ones read against the repository root. */
export interface LedgerPaths {
  readonly metaResultPath: string;
  readonly outDir: string;
}

/** What {@link renderLedger} is built over: the repository's root and the file operations. */
interface RenderLedgerPorts {
  readonly repoRoot: string;
  readonly files: PathProbe & Pick<SyncFileSystem, 'readText'>;
  /** Create a directory and any missing parents. */
  readonly makeDirectory: (directory: string) => Promise<unknown>;
  /** The operations the shared atomic writer is built over. */
  readonly disk: AtomicFileSystem;
}

/** Read + JSON-parse the checkpoint behind a controlled boundary — never a raw stack. */
function readCheckpoint(
  filePath: string,
  files: RenderLedgerPorts['files'],
): Result<unknown, Error> {
  try {
    const parsed: unknown = JSON.parse(files.readText(filePath));
    return ok(parsed);
  } catch (error) {
    return err(
      new Error(
        `Failed to read or parse the meta-result checkpoint at ${filePath}: ${error instanceof Error ? error.message : String(error)}`,
        { cause: error },
      ),
    );
  }
}

/** Resolve both flag paths against the repo root, refusing escapes (S8707). */
function resolvePaths(
  flags: LedgerPaths,
  { repoRoot, files }: RenderLedgerPorts,
): Result<{ metaResult: string; outDir: string }, Error> {
  const safeMetaResult = resolveReadPathWithinRepo(repoRoot, flags.metaResultPath, {
    realpath: files.realpath,
  });
  if (!safeMetaResult.ok) {
    return safeMetaResult;
  }
  const safeOutDir = resolveWriteTargetWithinRepo(repoRoot, flags.outDir, files);
  if (!safeOutDir.ok) {
    return safeOutDir;
  }
  return ok({ metaResult: safeMetaResult.value, outDir: safeOutDir.value });
}

/** Load the checkpoint and re-validate it down to the successful ledger rows. */
function loadLedgerRows(
  filePath: string,
  files: RenderLedgerPorts['files'],
): Result<readonly LedgerRow[], Error> {
  const raw = readCheckpoint(filePath, files);
  if (!raw.ok) {
    return raw;
  }
  const parsed = parseMetaResult(raw.value);
  if (!parsed.ok) {
    return parsed;
  }
  if (!parsed.value.ok) {
    return err(new Error(`meta stage did not succeed: ${parsed.value.error}`));
  }
  return ok(parsed.value.rows);
}

/**
 * Render the checkpoint's ledger into the output directory.
 *
 * @param flags - The two flag paths, relative ones read against the repository root.
 * @param ports - The repository root and the file operations.
 * @returns The line that says what was written, or the error that stopped the command.
 */
export async function renderLedger(
  flags: LedgerPaths,
  ports: RenderLedgerPorts,
): Promise<Result<string, Error>> {
  const paths = resolvePaths(flags, ports);
  if (!paths.ok) {
    return paths;
  }
  const rows = loadLedgerRows(paths.value.metaResult, ports.files);
  if (!rows.ok) {
    return rows;
  }
  return writePair(paths.value.outDir, rows.value, ports);
}

/** Put the two ledger files in the output directory, each whole. */
async function writePair(
  outDir: string,
  rows: readonly LedgerRow[],
  ports: RenderLedgerPorts,
): Promise<Result<string, Error>> {
  const writeText = atomicTextWriter(ports.disk);
  const jsonPath = path.join(outDir, 'fix-ledger.v1.json');
  const mdPath = path.join(outDir, 'fix-ledger.v1.md');
  try {
    await ports.makeDirectory(outDir);
    await writeText(jsonPath, renderLedgerJson(rows));
    await writeText(mdPath, renderLedgerMarkdown(rows));
  } catch (error) {
    return err(
      new Error(
        `Failed to write the ledger files in ${outDir}; the pair there may be incomplete: ${error instanceof Error ? error.message : String(error)}`,
        { cause: error },
      ),
    );
  }
  return ok(`wrote ${jsonPath} and ${mdPath} (${rows.length} row(s))`);
}
