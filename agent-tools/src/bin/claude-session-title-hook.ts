#!/usr/bin/env node
/**
 * Claude Code `UserPromptSubmit` hook adapter that sets the session's title.
 *
 * @remarks
 * The thin impure entry of `claude/session-title.ts`. `.claude/settings.json`
 * registers the built file through `.claude/hooks/_lib/log-hook-errors.sh`.
 *
 * A failure that this program catches is logged here, in fixed words, and ends
 * with exit 0, on which the wrapper logs nothing. It never ends with 2, the one
 * code that blocks a prompt. Where `agent-tools` is not built, `node` finds no
 * program and exits 1 at each prompt: the wrapper logs that, and the prompt goes on.
 *
 * @packageDocumentation
 */

import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { claudeSessionIdentityHookEnvironmentFromProcessEnv } from '../claude/session-identity-hook.js';
import { runSessionTitleHook } from '../claude/session-title.js';

runSessionTitleHook({
  readStdin: () => readFileSync(0, 'utf8'),
  environment: claudeSessionIdentityHookEnvironmentFromProcessEnv(process.env),
  write: (text) => {
    // Written by descriptor, so that a failure is thrown here, where it is caught;
    // `process.stdout` would raise it later, and end the program with 1.
    writeFileSync(1, text);
  },
  logError: (line) => {
    try {
      const logDir = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), '.claude', 'logs');
      mkdirSync(logDir, { recursive: true });
      appendFileSync(resolve(logDir, 'hook-errors.log'), line);
    } catch {
      // The log cannot be written; the same fixed line goes to stderr.
      process.stderr.write(line);
    }
  },
  nowIso: () => new Date().toISOString(),
});
