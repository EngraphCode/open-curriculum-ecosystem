#!/usr/bin/env node

/** The `session-cost` command as a process. */

import { writeErrorLine, writeLine } from '../core/terminal-output.js';
import { runSessionCost } from '../session-cost/command.js';
import { nodeSkillUseFileSystem } from '../skill-use/file-system-node.js';

const { exitCode, output, errors } = await runSessionCost({
  argv: process.argv.slice(2),
  cwd: process.cwd(),
  fs: nodeSkillUseFileSystem,
});
output.forEach((line) => {
  writeLine(line);
});
errors.forEach((line) => {
  writeErrorLine(line);
});
process.exitCode = exitCode;
