#!/usr/bin/env node
/**
 * Claude Code `PreCompact` observer hook: record what the harness sends at a
 * compaction, print nothing on stdout, and never block it.
 *
 * @remarks
 * The thin impure entry. It reads stdin, binds the measurements to `node:fs`
 * (`claude/pre-compact-observe/node-io.ts`), and hands them to
 * `observePreCompact` (`claude/pre-compact-observe/observe.ts`), which
 * appends the observation or logs why it could not.
 *
 * It never writes to stdout: Claude Code takes what a `PreCompact` hook
 * prints there, on exit 0, as instructions for the compaction summary. A
 * failure goes to `.claude/logs/hook-errors.log`, and the hook exits 0. A
 * failure the observer cannot log there goes to stderr with exit 1, on which
 * the hook-error wrapper makes its own append to that log and passes the
 * stderr on; on exit 0 the wrapper logs nothing.
 *
 * It never exits 2, the one code on which the harness blocks a compaction; the
 * harness treats exit 1 as a non-blocking error (ADR-167). A thrown Error is logged by its code or name.
 * Throws are narrowed through `failureAsError` (owner ruling, 2026-07-20). A
 * non-Error narrowed at an inner boundary (the stdin read, the append's
 * file-system edge) reaches the entry as a TypeError and is logged. One that
 * reaches the entry's catch un-narrowed crashes the hook with exit 1, which
 * the wrapper logs. A module that cannot load, or a missing build, also exits
 * 1, before any of this runs.
 *
 * @packageDocumentation
 */

import { randomUUID } from 'node:crypto';

import {
  listDirectory,
  measureTranscriptBytes,
  readCappedStdin,
} from '../claude/pre-compact-observe/node-io.js';
import { observePreCompact, reportThrown } from '../claude/pre-compact-observe/observe.js';
import { failureAsError } from '../core/failure-as-error.js';
import { nodeOwnerOnlyAppendFs } from '../core/owner-only-append-fs.js';

const unlogged = observeOrReport();
// `process.stderr` is first touched here, after stdin has been read to its
// end. Creating a standard stream can set its descriptor non-blocking, and
// where the harness gives the hook one socket for both, fd 0 would turn
// non-blocking with it and the read would give `EAGAIN` instead of the payload.
if (unlogged !== undefined) {
  process.stderr.write(`pre-compact-observe: ${unlogged}\n`);
  process.exitCode = 1;
}

/** Observe the compaction, or log a throw; what no log could take is returned. */
function observeOrReport(): string | undefined {
  const time = new Date().toISOString();
  try {
    const stdin = readCappedStdin();
    return observePreCompact(
      {
        time,
        uuid: randomUUID(),
        stdin,
        environment: process.env,
        cwd: process.cwd(),
        argv: process.argv,
        measureTranscriptBytes,
        listDirectory,
      },
      nodeOwnerOnlyAppendFs,
    );
  } catch (error) {
    return reportThrown(
      failureAsError(error, 'pre-compact-observe hook'),
      { time, environment: process.env },
      nodeOwnerOnlyAppendFs,
    );
  }
}
