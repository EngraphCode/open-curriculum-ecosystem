#!/usr/bin/env node
/**
 * Claude Code hook that shows the Lead Coordinator the goal in hand, its plan and the last judgement of the
 * work beside each start of an agent.
 *
 * @remarks
 * The thin impure entry of `claude/goal-in-view/start-event.ts`, for `PreToolUse` on `Agent|Workflow`,
 * through the wrapper `.claude/hooks/_lib/log-hook-errors.sh`. It refuses no start. It ends with 0, or with
 * 1 at a fault, which the wrapper logs and which lets the start go ahead. It never ends with 2, the code
 * that would refuse the start.
 *
 * @packageDocumentation
 */

import { readFileSync, writeFileSync } from 'node:fs';

import { nodeStartPorts } from '../claude/goal-in-view/node-ports.js';
import { startAtEvent } from '../claude/goal-in-view/start-event.js';

const checkout = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const output = startAtEvent(readFileSync(0, 'utf8'), checkout, nodeStartPorts);
// By descriptor, so that all of it is written before the process ends.
if (output.ok) {
  writeFileSync(1, output.value);
} else {
  writeFileSync(2, `${output.error}\n`);
  process.exitCode = 1;
}
