/**
 * A frame in one colour: the terminal theme's green.
 *
 * @packageDocumentation
 */

import type { LogoFrame } from '../logo.js';

/**
 * One picture of a mark that is all in the terminal theme's green.
 *
 * @param rows - The picture's rows, from top to bottom.
 * @returns The frame.
 */
export function inGreen(rows: readonly string[]): LogoFrame {
  return rows.map((text) => [{ text, ink: 'green' }]);
}
