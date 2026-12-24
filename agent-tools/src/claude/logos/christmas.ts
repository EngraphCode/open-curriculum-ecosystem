/**
 * The Christmas logo: a lit fir tree under a star, with snow falling round it.
 *
 * @remarks
 * Eight frames of five rows by seven columns, the size of the default `oak`
 * logo. They are composed once, from the scene below, rather than written out:
 * at each step every light takes the next colour, the snow falls two dots and
 * the star changes shape. After eight steps the snow is back where it began, so
 * the cycle has no seam. How it was designed and checked is in
 * `.agent/research/developer-experience/statusline-logos/statusline-logos.md`.
 *
 * Only block elements and braille patterns are used, which terminals draw one
 * column wide and most fonts carry.
 *
 * @packageDocumentation
 */

import type { Logo, LogoColour, LogoFrame, LogoSpan } from '../logo.js';

/**
 * The scene, one character for each terminal cell: `.` is sky, `<*>` the star,
 * `/`, `#` and `\` the tree, a digit a light on the tree, `|` the trunk, and `_`,
 * `-` and `=` the snow drifted against it, from low to high. Lights with the
 * same digit change colour together.
 */
const SCENE: readonly string[] = ['..<*>..', '../#\\..', './0#2\\.', '/3#1#0\\', '_-=|=-_'];

/** The cells of the scene that look the same in every frame. */
const STILL_CELLS: Readonly<Record<string, LogoSpan>> = {
  '/': { text: '▟', ink: 'fir' },
  '#': { text: '█', ink: 'fir' },
  '\\': { text: '▙', ink: 'fir' },
  '|': { text: '█', ink: 'bark' },
  _: { text: '▁', ink: 'frost' },
  '-': { text: '▂', ink: 'frost' },
  '=': { text: '▃', ink: 'frost' },
};

/** The star's two shapes: its side points and its bright half high, then low. */
const STAR_SHAPES: readonly Readonly<Record<string, LogoSpan>>[] = [
  {
    '<': { text: '▝', ink: 'gold' },
    '*': { text: '▀', ink: 'brightYellow', ground: 'gold' },
    '>': { text: '▘', ink: 'gold' },
  },
  {
    '<': { text: '▗', ink: 'gold' },
    '*': { text: '▄', ink: 'brightYellow', ground: 'gold' },
    '>': { text: '▖', ink: 'gold' },
  },
];

/** The colours a light passes through, in order. */
const LIGHT_COLOURS: readonly LogoColour[] = [
  'brightRed',
  'brightYellow',
  'brightBlue',
  'brightPink',
];

/** Dots across and down one braille cell, and the bit each dot sets. */
const DOTS_ACROSS = 2;
const DOTS_DOWN = 4;
const DOT_BITS = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
] as const;
const BLANK_BRAILLE = 0x2800;

/** Frames in the cycle, and the dots a flake falls between two of them. */
const FRAME_COUNT = 8;
const FALL_PER_FRAME = 2;
/** A flake falls out of the bottom of the sky and back in at the top. */
const FALL_HEIGHT = FRAME_COUNT * FALL_PER_FRAME;

/** Where each flake starts, in dots from the left and from the top. */
const FLAKES: readonly { readonly across: number; readonly down: number }[] = [
  { across: 0, down: 2 },
  { across: 1, down: 7 },
  { across: 0, down: 13 },
  { across: 2, down: 5 },
  { across: 3, down: 10 },
  { across: 3, down: 0 },
  { across: 10, down: 3 },
  { across: 11, down: 8 },
  { across: 10, down: 14 },
  { across: 12, down: 11 },
  { across: 13, down: 6 },
  { across: 12, down: 0 },
];

/** A sky cell: the flakes that are inside it at this step, or blank. */
function skyCell(row: number, column: number, step: number): LogoSpan {
  let bits = 0;
  for (const flake of FLAKES) {
    const down = (flake.down + step * FALL_PER_FRAME) % FALL_HEIGHT;
    const isInside =
      Math.floor(flake.across / DOTS_ACROSS) === column && Math.floor(down / DOTS_DOWN) === row;
    if (isInside) {
      bits |= DOT_BITS[down % DOTS_DOWN]?.[flake.across % DOTS_ACROSS] ?? 0;
    }
  }
  return { text: String.fromCodePoint(BLANK_BRAILLE + bits), ink: 'frost' };
}

/** The colour of a numbered light at a step. */
function lightColour(light: number, step: number): LogoColour {
  return LIGHT_COLOURS[(light + step) % LIGHT_COLOURS.length] ?? 'brightPink';
}

/** One cell of the scene as it looks at a step. */
function cellAt(symbol: string, row: number, column: number, step: number): LogoSpan {
  const still = STILL_CELLS[symbol];
  if (still !== undefined) {
    return still;
  }
  const starPart = STAR_SHAPES[step % STAR_SHAPES.length]?.[symbol];
  if (starPart !== undefined) {
    return starPart;
  }
  if (symbol === '.') {
    return skyCell(row, column, step);
  }
  return { text: '▀', ink: lightColour(Number(symbol), step), ground: 'fir' };
}

/** The whole scene at a step. */
function sceneAt(step: number): LogoFrame {
  return SCENE.map((line, row) =>
    [...line].map((symbol, column) => cellAt(symbol, row, column, step)),
  );
}

/** The Christmas logo. */
export const CHRISTMAS: Logo = {
  name: 'christmas',
  frames: [
    sceneAt(0),
    ...Array.from({ length: FRAME_COUNT - 1 }, (_, index) => sceneAt(index + 1)),
  ],
};
