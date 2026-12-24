#!/usr/bin/env node

/** The `presence` command as a process: the real computer behind the rules. */

import { homedir } from 'node:os';

import {
  createProcessTable,
  createSessionFolder,
  resolveSessionsDir,
} from '../claude/claude-sessions-io.js';
import { readClaudeSessions } from '../claude/claude-sessions.js';
import { finishRun } from '../core/terminal-output.js';
import { runPresence } from '../presence/command.js';
import { readIdleTime, readScreenLocked } from '../presence/registry-io.js';
import { readSaidAway, recordSaidAway, resolveSaidAwayFile } from '../presence/said-away.js';
import { playSound } from '../presence/sound-io.js';

const sessionFolder = createSessionFolder(resolveSessionsDir(process.env, homedir()));
const saidAwayFile = resolveSaidAwayFile(process.env, homedir());

finishRun(
  runPresence({
    argv: process.argv.slice(2),
    readings: {
      isMac: process.platform === 'darwin',
      now: Date.now,
      saidAway: () => readSaidAway(saidAwayFile),
      screenLocked: readScreenLocked,
      idleTime: readIdleTime,
      sessions: () =>
        readClaudeSessions(sessionFolder, createProcessTable(), undefined, Date.now()),
    },
    recordSaidAway: (saidAway) => recordSaidAway(saidAwayFile, saidAway),
    playSound,
  }),
);
