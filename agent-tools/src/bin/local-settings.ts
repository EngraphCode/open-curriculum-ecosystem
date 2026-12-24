#!/usr/bin/env node

/** The `local-settings` command as a process, for the checkout that it is run in. */

import { join, resolve } from 'node:path';

import { finishRun } from '../core/terminal-output.js';
import { runLocalSettings, type SettingsFile } from '../local-settings/command.js';
import { nodePerson } from '../local-settings/person-node.js';
import { nodeSettingsFile, readText } from '../local-settings/settings-file-node.js';

const settings = nodeSettingsFile(join(process.cwd(), '.claude', 'settings.local.json'));

/**
 * Replace the file with every signal held. With a listener a signal waits until the running code
 * ends, so that none can stop the command between writing the new file and renaming it. While the
 * person is asked, there is no listener, and Ctrl+C ends the command.
 */
const replace: SettingsFile['replace'] = (before, after) => {
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.on(signal, () => undefined);
  }
  return settings.replace(before, after);
};

finishRun(
  runLocalSettings({
    argv: process.argv.slice(2),
    person: nodePerson(),
    readLines: (path) => readText(resolve(path), 'the lines file'),
    settings: { ...settings, replace },
  }),
);
