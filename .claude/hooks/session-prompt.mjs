#!/usr/bin/env node
/**
 * Claude Code `UserPromptSubmit` hook: give the session its title.
 *
 * Loads the built adapter, `agent-tools/dist/src/bin/claude-session-title-hook.js`,
 * in this process, so a prompt starts Node once. It does not read stdin itself:
 * the message that was sent is read by the adapter alone.
 *
 * Every path ends with exit 0 and never stops a prompt. An adapter that is not
 * built, or does not load, is logged in `.claude/logs/hook-errors.log` as a fixed
 * line. The line's format comes from committed source, loaded inside a `try`, so
 * that a Node that cannot load it still exits 0.
 */

import { appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repoRoot =
  process.env.CLAUDE_PROJECT_DIR ?? resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const adapterPath = resolve(repoRoot, 'agent-tools/dist/src/bin/claude-session-title-hook.js');

let errorLine;
try {
  ({ sessionTitleErrorLine: errorLine } =
    await import('../../agent-tools/src/claude/session-title-error-line.ts'));
} catch {
  errorLine = (nowIso) => `[${nowIso}] session-title: line format not loaded\n`;
}

function logFailure(failure) {
  const line = errorLine(new Date().toISOString(), failure);
  try {
    const logDir = resolve(repoRoot, '.claude', 'logs');
    mkdirSync(logDir, { recursive: true });
    appendFileSync(resolve(logDir, 'hook-errors.log'), line);
  } catch {
    process.stderr.write(line);
  }
}

if (existsSync(adapterPath)) {
  process.env.CLAUDE_PROJECT_DIR = repoRoot;
  try {
    await import(pathToFileURL(adapterPath).href);
  } catch {
    logFailure('adapter not loaded');
  }
} else {
  logFailure('adapter not built');
}
