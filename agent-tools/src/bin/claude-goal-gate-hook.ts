#!/usr/bin/env node
/**
 * Claude Code hook that lets the Lead Coordinator start an agent only for a work plan of the goal in hand.
 *
 * @remarks
 * The thin impure entry of `claude/goal-gate/gate-event.ts`, for `PreToolUse` on `Agent|Workflow`, through
 * the wrapper `.claude/hooks/run-pretooluse-guard.mjs`. It ends with 0, in silence for a pass and with the
 * refusal on stdout. It ends with 2, which refuses the start, where it cannot read its payload; the wrapper
 * refuses too where it crashes.
 *
 * @packageDocumentation
 */

import { readFileSync, writeFileSync } from 'node:fs';

import { gateAtEvent } from '../claude/goal-gate/gate-event.js';
import { nodeGatePorts } from '../claude/goal-gate/node-ports.js';

const checkout = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const output = gateAtEvent(readFileSync(0, 'utf8'), checkout, nodeGatePorts);
// By descriptor, so that all of it is written before the process ends.
if (output.ok) {
  writeFileSync(1, output.value);
} else {
  writeFileSync(2, `${output.error}\n`);
  process.exitCode = 2;
}
