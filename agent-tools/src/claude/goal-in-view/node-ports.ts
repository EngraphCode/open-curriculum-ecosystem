/**
 * What the goal in view takes from the real computer.
 *
 * @packageDocumentation
 */

import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

import { nodeCheckPorts } from '../alignment-check/node-io.js';
import type { StartPorts } from './start-event.js';

/** The real computer. A write that fails throws, and the words beside the start give the reason. */
export const nodeStartPorts: StartPorts = {
  ...nodeCheckPorts,
  appendText: (path, text) => {
    mkdirSync(dirname(path), { recursive: true });
    appendFileSync(path, text, { mode: 0o600 });
  },
};
