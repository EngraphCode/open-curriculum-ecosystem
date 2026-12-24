/**
 * The Practice logo: a loop open on the left, with two lines inside it.
 *
 * @remarks
 * How it was made is in
 * `.agent/research/developer-experience/statusline-logos/statusline-logos.md`.
 *
 * @packageDocumentation
 */

import type { Logo, LogoColour, LogoRow } from '../logo.js';

const TOP: LogoRow = [{ text: '⠛⠛⠛⠛⠛⠛⠛⠛⠛⠳⢦⣄⠀', ink: 'rust' }];

const TOP_LIT: LogoRow = [
  { text: '⠛⠛⠛⠛', ink: 'rust' },
  { text: '⠛⠛⠛', ink: 'text' },
  { text: '⠛⠛⠳⢦⣄⠀', ink: 'rust' },
];

/** The three middle rows: the two inner lines, and the loop's turn in the colour given. */
function middle(turn: LogoColour): readonly LogoRow[] {
  return [
    [
      { text: '⠤⠤⠤⠤⠤⠤⠤⠤⠀⠀⠀', ink: 'grey' },
      { text: '⠹⣆', ink: turn },
    ],
    [{ text: '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣿', ink: turn }],
    [
      { text: '⠒⠒⠒⠒⠒⠒⠒⠒⠀⠀⠀', ink: 'grey' },
      { text: '⣰⠏', ink: turn },
    ],
  ];
}

const BOTTOM: LogoRow = [{ text: '⣤⣤⣤⣤⣤⣤⣤⣤⣤⡴⠞⠋⠀', ink: 'rust' }];

const BOTTOM_LIT: LogoRow = [
  { text: '⣤⣤⣤⣤', ink: 'rust' },
  { text: '⣤⣤⣤', ink: 'text' },
  { text: '⣤⣤⡴⠞⠋⠀', ink: 'rust' },
];

/**
 * Five rows by thirteen columns of braille. The first frame is the whole mark;
 * in the other three a short light, in the terminal's own text colour, goes in
 * along the top, round the turn and back out along the bottom.
 */
export const PRACTICE: Logo = {
  name: 'practice',
  frames: [
    [TOP, ...middle('rust'), BOTTOM],
    [TOP_LIT, ...middle('rust'), BOTTOM],
    [TOP, ...middle('text'), BOTTOM],
    [TOP, ...middle('rust'), BOTTOM_LIT],
  ],
};
