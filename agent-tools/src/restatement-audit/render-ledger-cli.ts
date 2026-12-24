/**
 * CLI: read a committed META stage result checkpoint and write the final fix-ledger.
 *
 * @remarks
 * Reads the meta stage's own `MetaResult` checkpoint JSON (re-validated with
 * `parseMetaResult` — the Node-side boundary re-parses everything it reads back), then
 * writes `fix-ledger.v1.json` + `fix-ledger.v1.md` via `render-ledger.ts`, each put in
 * place whole by the shared atomic writer (`collaboration-state/atomic-file.ts`). Implements
 * the repository CLI help contract (README §CLI help contract): `--help` prints the
 * full usage block and exits 0; flag misuse prints the error AND the block, non-zero;
 * unreadable or malformed checkpoint JSON fails with a controlled, path-specific
 * message, never a raw stack.
 *
 * @packageDocumentation
 */

import { mkdir } from 'node:fs/promises';
import path from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { writeTextAtomically } from '../collaboration-state/atomic-file.js';
import { isEntryModule } from '../core/entry-module.js';
import {
  resolveReadPathWithinRepo,
  resolveWriteTargetWithinRepo,
  type PathProbe,
} from '../core/flag-path-resolve.js';
import { parseFlags } from '../core/parse-flags.js';
import { resolveRepoRoot } from '../core/repo-root.js';
import { nodeSyncFileSystem, type SyncFileSystem } from '../core/sync-file-system.js';
import type { LedgerRow } from './ledger-rows.js';
import { renderLedgerJson, renderLedgerMarkdown } from './render-ledger.js';
import { parseMetaResult } from './workflows/stage-io.js';

/** The full usage block the agent-tools help contract requires (README §CLI help contract). */
const USAGE = `Usage: pnpm restatement-audit-render-ledger --meta-result <meta.result.json> --out-dir <dir>

Read a committed META stage result checkpoint and write the final fix-ledger
(fix-ledger.v1.json + fix-ledger.v1.md) into the output directory (created if
absent). Relative flag paths resolve against the repository root; both paths
must stay inside the repository (traversal and symlink escapes refuse,
tssecurity:S8707).

Required:
  --meta-result <path>   Committed MetaResult checkpoint JSON (REQUIRED;
                         re-validated on read — a failed or malformed
                         checkpoint refuses with a named reason).
  --out-dir <path>       Output directory for the two ledger files (REQUIRED).

Other:
  --help                 Print this usage block and exit 0.

Example:
  pnpm restatement-audit-render-ledger --meta-result .agent/reports/restatement-audit/meta.result.json --out-dir .agent/reports/restatement-audit
`;

/** Print the error AND the full usage block, then flag a non-zero exit (help contract). */
function failWithUsage(message: string): void {
  process.stderr.write(`${message}\n\n${USAGE}`);
  process.exitCode = 1;
}

/** Runtime failures (unreadable/malformed checkpoint) are not flag misuse — no usage block. */
function fail(message: string): void {
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}

interface CliFlags {
  readonly metaResultPath: string;
  readonly outDir: string;
}

/** What {@link renderLedger} is built over: the repository's root and the file operations. */
interface RenderLedgerPorts {
  readonly repoRoot: string;
  readonly files: PathProbe & Pick<SyncFileSystem, 'readText'>;
  /** Create a directory and any missing parents. */
  readonly makeDirectory: (directory: string) => Promise<unknown>;
  /** Put a file in place whole: what stood at the path is replaced, never written through. */
  readonly writeText: (filePath: string, text: string) => Promise<void>;
}

function parseCliFlags(): Result<CliFlags, Error> {
  const flags = parseFlags({
    options: {
      'meta-result': { type: 'string' },
      'out-dir': { type: 'string' },
    },
  });
  if (!flags.ok) {
    return flags;
  }
  const metaResultPath = flags.value['meta-result'];
  const outDir = flags.value['out-dir'];
  if (metaResultPath === undefined || outDir === undefined) {
    return err(new Error('Missing required flag(s): --meta-result and --out-dir are REQUIRED.'));
  }
  return ok({ metaResultPath, outDir });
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
  flags: CliFlags,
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
 * @returns The line that says what was written, or the reason nothing was.
 */
export async function renderLedger(
  flags: CliFlags,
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
  await ports.makeDirectory(paths.value.outDir);
  const jsonPath = path.join(paths.value.outDir, 'fix-ledger.v1.json');
  const mdPath = path.join(paths.value.outDir, 'fix-ledger.v1.md');
  await ports.writeText(jsonPath, renderLedgerJson(rows.value));
  await ports.writeText(mdPath, renderLedgerMarkdown(rows.value));
  return ok(`wrote ${jsonPath} and ${mdPath} (${rows.value.length} row(s))`);
}

async function main(): Promise<void> {
  if (process.argv.includes('--help')) {
    process.stdout.write(USAGE);
    return;
  }
  const flags = parseCliFlags();
  if (!flags.ok) {
    failWithUsage(flags.error.message);
    return;
  }
  const rendered = await renderLedger(flags.value, {
    repoRoot: resolveRepoRoot(import.meta.url),
    files: nodeSyncFileSystem,
    makeDirectory: (directory) => mkdir(directory, { recursive: true }),
    writeText: writeTextAtomically,
  });
  if (!rendered.ok) {
    fail(rendered.error.message);
    return;
  }
  process.stdout.write(`${rendered.value}\n`);
}

if (isEntryModule(import.meta.url, process.argv[1])) {
  await main();
}
