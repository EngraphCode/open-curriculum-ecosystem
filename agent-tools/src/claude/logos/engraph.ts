/**
 * The Engraph logo: a red hub joined to eight nodes.
 *
 * @remarks
 * How it was made, and how to draw it again if the mark changes, is in
 * `.agent/research/developer-experience/statusline-logos/statusline-logos.md`.
 *
 * @packageDocumentation
 */

import type { Logo, LogoRow } from '../logo.js';

/** A row outside the hub, in the terminal's own text colour. */
function plain(text: string): LogoRow {
  return [{ text, ink: 'text' }];
}

/** A row through the hub, with what stands to the left and right of it. */
function throughHub(left: string, hub: string, right: string): LogoRow {
  return [
    { text: left, ink: 'text' },
    { text: hub, ink: 'red' },
    { text: right, ink: 'text' },
  ];
}

/**
 * Six rows by twelve columns of braille, in one frame, so it does not move. The
 * hub fills whole cells, because a cell has one colour; that is why the mark is
 * six rows tall.
 */
export const ENGRAPH: Logo = {
  name: 'engraph',
  frames: [
    [
      plain('⠀⣠⣄⠀⠀⢾⡷⠀⠀⣠⣄⠀'),
      plain('⠀⠙⠛⢄⠀⠸⠇⠀⡠⠛⠋⠀'),
      throughHub('⢀⣤⣀⡀', '⣴⣿⣿⣦', '⢀⣀⣤⡀'),
      throughHub('⠈⠛⠉⠁', '⠻⣿⣿⠟', '⠈⠉⠛⠁'),
      plain('⠀⣠⣤⠊⠀⢰⡆⠀⠑⣤⣄⠀'),
      plain('⠀⠙⠋⠀⠀⢾⡷⠀⠀⠙⠋⠀'),
    ],
  ],
};
