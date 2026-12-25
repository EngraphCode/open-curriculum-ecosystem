#!/usr/bin/env node

/** The `session-cost` command as a process. */

import { finishRun } from '../core/terminal-output.js';
import { runSessionCost } from '../session-cost/command.js';
import { nodeSkillUseFileSystem } from '../skill-use/file-system-node.js';

finishRun(
  await runSessionCost({
    argv: process.argv.slice(2),
    fs: nodeSkillUseFileSystem,
  }),
);
