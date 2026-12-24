#!/usr/bin/env node

/** The `plans` command as a process. It reads the clock once, for the rules that ask for the time. */

import { runAsProcess } from '../plans/command-result.js';
import { runPlansCommand } from '../plans/command.js';

const now = new Date().toISOString();

await runAsProcess(async (input) => runPlansCommand({ ...input, now }));
