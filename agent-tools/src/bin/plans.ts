#!/usr/bin/env node

/** The `plans` command as a process. It reads the clock once, for the rules and the ids that ask for the time. */

import { randomBytes } from 'node:crypto';

import { realGitRunner } from '../coordination/git.js';
import { runAsProcess } from '../plans/command-result.js';
import { runPlansCommand } from '../plans/command.js';
import { nodeWriter } from '../plans/write-file.js';

const digits = (count: number): string => randomBytes(count).toString('hex').slice(0, count);
const mint = { now: Date.now(), digits };

await runAsProcess(async ({ argv, cwd }) =>
  runPlansCommand({ argv, cwd, mint, fileSystem: nodeWriter, runGit: realGitRunner }),
);
