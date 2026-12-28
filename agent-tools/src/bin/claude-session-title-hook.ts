#!/usr/bin/env node
/**
 * Claude Code `UserPromptSubmit` hook adapter that sets the session's title.
 *
 * @remarks
 * The thin impure entry of `claude/session-title.ts`. It is loaded by
 * `.claude/hooks/session-prompt.mjs`, and always ends with exit 0: a prompt is
 * never stopped by it.
 *
 * @packageDocumentation
 */

import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { claudeSessionIdentityHookEnvironmentFromProcessEnv } from '../claude/session-identity-hook.js';
import { runSessionTitleHook } from '../claude/session-title.js';

const logDir = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), '.claude', 'logs');

runSessionTitleHook({
  readStdin: () => readFileSync(0, 'utf8'),
  environment: claudeSessionIdentityHookEnvironmentFromProcessEnv(process.env),
  write: (text) => {
    process.stdout.write(text);
  },
  logError: (line) => {
    try {
      mkdirSync(logDir, { recursive: true });
      appendFileSync(resolve(logDir, 'hook-errors.log'), line);
    } catch {
      // The log cannot be written; the same fixed line goes to stderr.
      process.stderr.write(line);
    }
  },
  nowIso: () => new Date().toISOString(),
});
