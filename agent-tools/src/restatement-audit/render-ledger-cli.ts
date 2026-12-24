/**
 * CLI: read a committed META stage result checkpoint and write the final fix-ledger.
 *
 * @remarks
 * This file is the flags and the process: `write-ledger.ts` reads the checkpoint and writes
 * `fix-ledger.v1.json` + `fix-ledger.v1.md`. Implements the repository CLI help contract
 * (README §CLI help contract): `--help` prints the full usage block and exits 0; flag misuse prints the error AND the block, non-zero;
 * unreadable or malformed checkpoint JSON fails with a controlled, path-specific
 * message, never a raw stack.
 *
 * @packageDocumentation
 */

import { mkdir } from 'node:fs/promises';

import { err, ok, type Result } from '@oaknational/result';

import { nodeAtomicFileSystem } from '../collaboration-state/atomic-file.js';
import { parseFlags } from '../core/parse-flags.js';
import { resolveRepoRoot } from '../core/repo-root.js';
import { nodeSyncFileSystem } from '../core/sync-file-system.js';
import { renderLedger, type LedgerPaths } from './write-ledger.js';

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

function parseCliFlags(): Result<LedgerPaths, Error> {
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
    disk: nodeAtomicFileSystem(),
  });
  if (!rendered.ok) {
    fail(rendered.error.message);
    return;
  }
  process.stdout.write(`${rendered.value}\n`);
}

await main();
