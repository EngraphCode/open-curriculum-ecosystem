#!/usr/bin/env node

/** The `graph-check` command as a process. It reads the clock once, for the rules that ask for the time. */

import { realGitRunner } from '../coordination/git.js';
import { finishRun } from '../core/terminal-output.js';
import { runGraphCheck } from '../graph-check/command.js';
import { nodeDisk } from '../graph-check/disk.js';

finishRun(
  await runGraphCheck({
    argv: process.argv.slice(2),
    cwd: process.cwd(),
    now: new Date().toISOString(),
    runGit: realGitRunner,
    disk: nodeDisk,
  }),
);
