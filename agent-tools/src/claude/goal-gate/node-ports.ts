/**
 * What the goal gate takes from the real computer.
 *
 * @packageDocumentation
 */

import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

import { nodeCheckPorts } from '../alignment-check/node-io.js';
import type { GatePorts } from './gate-event.js';

/** The real computer. A write that fails throws, so that no start goes unlogged. */
export const nodeGatePorts: GatePorts = {
  ...nodeCheckPorts,
  appendText: (path, text) => {
    mkdirSync(dirname(path), { recursive: true });
    appendFileSync(path, text, { mode: 0o600 });
  },
};
