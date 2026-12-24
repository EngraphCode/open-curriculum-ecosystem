/**
 * The jcdotnet logo.
 *
 * @remarks
 * How it was made is in
 * `.agent/research/developer-experience/statusline-logos/statusline-logos.md`.
 *
 * @packageDocumentation
 */

import type { Logo } from '../logo.js';
import { inGreen } from './in-green.js';

/**
 * Five rows by fourteen columns of braille. The first frame is the mark; the
 * other three vary it by a few marginal dots.
 */
export const JCDOTNET: Logo = {
  name: 'jcdotnet',
  frames: [
    inGreen([
      '⠀⠀⠀⢸⣿⣷⠀⢀⣴⣿⡿⣿⣶⡄',
      '⠀⠀⠀⢸⣿⣿⠀⣾⣿⠇⠀⠈⠿⠿',
      '⠀⠀⠀⢸⣿⣿⠀⣿⣿⠀⠀⠀⠀⠀',
      '⣤⣤⠀⢸⣿⡟⠀⢿⣿⡆⠀⢀⣶⣶',
      '⠙⢿⣷⣿⠿⠁⠀⠈⠻⣿⣷⣿⠿⠃',
    ]),
    inGreen([
      '⠀⠀⠀⢸⣿⡇⠀⢠⣶⣿⢿⣿⣦⡀',
      '⠀⠀⠀⢸⣿⡇⠀⣿⣿⠁⠀⠸⠿⠧',
      '⠀⠀⠀⢸⣿⡇⠀⣿⣿⠀⠀⠀⠀⠀',
      '⣤⣤⠀⢸⣿⡇⠀⣿⣿⡀⠀⢰⣶⡆',
      '⠻⢿⣷⣿⠟⠁⠀⠘⠿⣿⣾⣿⠟⠁',
    ]),
    inGreen([
      '⠀⠀⠀⢸⣿⣿⠀⢀⣶⣿⠿⢿⣷⡄',
      '⠀⠀⠀⢸⣿⣿⠀⣾⣿⠃⠀⠈⠿⠿',
      '⠀⠀⠀⢸⣿⣿⠀⣿⣿⠀⠀⠀⠀⠀',
      '⣤⣤⡀⢸⣿⡟⠀⢻⣿⡆⠀⢀⣶⣶',
      '⠘⠿⣿⡿⠟⠁⠀⠈⠻⠿⣿⡿⠟⠁',
    ]),
    inGreen([
      '⠀⠀⠀⢸⣿⡇⠀⢠⣾⡿⠿⣿⣶⡄',
      '⠀⠀⠀⢸⣿⡇⠀⣿⣿⠁⠀⠘⠿⠗',
      '⠀⠀⠀⢸⣿⡇⠀⣿⣿⠀⠀⠀⠀⠀',
      '⣤⣤⠀⣸⣿⡇⠀⣿⣿⡀⠀⢰⣶⡖',
      '⠙⠿⣿⡿⠟⠀⠀⠈⠻⢿⣿⠿⠟⠁',
    ]),
  ],
};
