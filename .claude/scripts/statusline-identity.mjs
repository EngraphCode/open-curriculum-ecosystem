#!/usr/bin/env node
/**
 * Claude Code statusline shim.
 *
 * Loads the built Claude statusline adapter inside agent-tools,
 * `agent-tools/dist/src/claude/statusline-identity.js`, in this process: a
 * redraw comes every few seconds in every session, so it starts Node once. The
 * adapter reads Claude Code's stdin JSON and prints the statusline.
 *
 * Soft surface: a failure prints nothing on stdout, so the statusline never
 * disrupts the session. An adapter that is not built is silent, with exit 0;
 * one that throws leaves its error on stderr, with exit 1.
 *
 * Diagnosis: set `PRACTICE_STATUSLINE_LOG_FILE=/path/to/statusline.log` (must end
 * `.log`) before launching the session and the adapter appends each
 * invocation's raw stdin payload there, one timestamped line per
 * invocation (malformed and noop payloads included).
 */

import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Prefer CLAUDE_PROJECT_DIR (set by Claude Code in newer versions) over
// positional path arithmetic, which would silently drift if `.claude/scripts/`
// or `agent-tools/` ever relocates.
const repoRoot =
  process.env.CLAUDE_PROJECT_DIR ?? resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const adapterPath = resolve(repoRoot, 'agent-tools/dist/src/claude/statusline-identity.js');

if (existsSync(adapterPath)) {
  // The adapter resolves a relative PRACTICE_STATUSLINE_LOG_FILE against the
  // project directory, never its working directory (which is the session's and
  // moves), so the project directory is set for it whichever harness version
  // launched this shim.
  process.env.CLAUDE_PROJECT_DIR = repoRoot;
  await import(pathToFileURL(adapterPath).href);
}
