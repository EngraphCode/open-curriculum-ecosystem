#!/usr/bin/env node

/** The `local-settings` command as a process, for the checkout that it is run in. */

import { join, resolve } from 'node:path';

import { finishRun } from '../core/terminal-output.js';
import { runLocalSettings } from '../local-settings/command.js';
import { nodeSettingsFile, readText } from '../local-settings/settings-file-node.js';

// With a listener a signal waits until the running code ends, so that none can stop the command
// between writing the new file and renaming it.
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(signal, () => undefined);
}

finishRun(
  runLocalSettings({
    argv: process.argv.slice(2),
    readLines: (path) => readText(resolve(path), 'the lines file'),
    settings: nodeSettingsFile(join(process.cwd(), '.claude', 'settings.local.json')),
  }),
);
