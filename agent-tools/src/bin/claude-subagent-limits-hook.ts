#!/usr/bin/env node
/**
 * Claude Code hook that tells a Coordinator which of its subagents run for too long.
 *
 * @remarks
 * The thin impure entry of `claude/subagent-limits/look.ts`, registered in the frontmatter of the
 * Coordinator's agent definitions with `asyncRewake: true`: it runs in the background, and exit code 2
 * shows what it printed to the main session, waking an idle one, also where the event was a subagent's
 * own. It ends with 0 in silence where there is nothing to tell.
 *
 * With no argument it looks at once. With `--at-limit`, for the calls that start an agent, it first
 * waits until that agent would pass the limit of minutes of its type: once, or, where the type is not
 * known, until each limit in turn. An agent that hangs makes no event, so that wait is what finds it
 * while the session is idle. The harness ends the hook at its `timeout`.
 *
 * The message goes out on stdout, since the wrapper `.claude/hooks/_lib/log-hook-errors.sh` keeps the
 * stderr of each exit that is not 0. A payload that cannot be used, or a missing build, ends with 1:
 * the wrapper logs it, and nobody is woken.
 *
 * @packageDocumentation
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as setTimeoutPromise } from 'node:timers/promises';
import { setFlagsFromString } from 'node:v8';

import { lookAtEvent } from '../claude/subagent-limits/look.js';
import { nodeLookPorts } from '../claude/subagent-limits/node-ports.js';
import { lookAtLimits } from '../claude/subagent-limits/waits.js';

// A look goes through gigabytes of rows and keeps little of them. Without this, the engine lets its space
// for new objects grow by more than a hundred megabytes meanwhile.
setFlagsFromString('--semi-space-growth-factor=1');

const payload = readFileSync(0, 'utf8');
const checkout = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const result = process.argv.includes('--at-limit')
  ? await lookAtLimits(payload, checkout, nodeLookPorts, setTimeoutPromise)
  : lookAtEvent(payload, checkout, nodeLookPorts);
// By descriptor, so that all of it is written before the process ends.
if (!result.ok) {
  writeFileSync(2, `${result.error}\n`);
  process.exitCode = 1;
} else if (result.value !== undefined) {
  writeFileSync(1, result.value);
  process.exitCode = 2;
}
