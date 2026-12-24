#!/usr/bin/env node

/** The `presence` command as a process: the real computer behind the rules. */

import { homedir } from 'node:os';

import { finishRun } from '../core/terminal-output.js';
import { runPresence } from '../presence/command.js';
import { readIdleTime, readScreenLocked } from '../presence/registry-io.js';
import { readSaidAway, recordSaidAway, resolveSaidAwayFile } from '../presence/said-away.js';
import { playSound } from '../presence/sound-io.js';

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
      // Nothing reads the sessions yet, so the rule about an unanswered question is passed over.
      attention: () => ({ legible: false, waitingForPerson: [], sessions: [] }),
    },
    recordSaidAway: (saidAway) => recordSaidAway(saidAwayFile, saidAway),
    playSound,
  }),
);
