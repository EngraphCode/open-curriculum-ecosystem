#!/usr/bin/env node
/**
 * Claude Code hook that brings the Lead Coordinator a goal alignment check from time to time.
 *
 * @remarks
 * The thin impure entry of `claude/alignment-check/hook-event.ts`. It is made to be registered in the
 * frontmatter of the Lead Coordinator's agent definition and nowhere else, with `asyncRewake: true`: it runs in the
 * background, and exit code 2 shows what it printed to the session, waking an idle one. So 2 is its
 * code for a report, and for the one line that says a check failed. It ends with 0 in silence where
 * there is nothing to tell.
 *
 * The harness shows stderr, or stdout where stderr is empty. The message goes out on stdout, since the
 * wrapper `.claude/hooks/_lib/log-hook-errors.sh`, through which ADR-167 has every hook registered,
 * keeps the stderr of each exit that is not 0 for good. Of a report it logs only that there was an exit.
 * A fault before a check has begun, or a missing build, ends with 1: the wrapper logs it, and nobody
 * is woken.
 *
 * @packageDocumentation
 */

import { readFileSync, writeFileSync } from 'node:fs';

import { checkAtEvent } from '../claude/alignment-check/hook-event.js';
import { nodeCheckPorts } from '../claude/alignment-check/node-io.js';

const message = await checkAtEvent(
  readFileSync(0, 'utf8'),
  {
    environment: process.env,
    checkout: process.env.CLAUDE_PROJECT_DIR ?? process.cwd(),
  },
  nodeCheckPorts,
);
if (message !== undefined) {
  // By descriptor, so that all of it is written before the process ends.
  writeFileSync(1, message);
  process.exitCode = 2;
}
