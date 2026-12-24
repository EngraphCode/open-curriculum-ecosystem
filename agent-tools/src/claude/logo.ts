/**
 * What a statusline logo is, and how one frame of it is painted.
 *
 * @remarks
 * A logo is data: a name and one or more frames. A frame is rows, a row is
 * spans, and a span is text in one named colour. The renderer paints whichever
 * logo it is given and knows none by name; the built-in logos are in `logos/`,
 * and `logo-choice.ts` decides which one a redraw shows.
 *
 * **The shape rule.** A logo has at least one frame, every frame has the same
 * number of rows, and every row of every frame has the same display width, so
 * the text beside the logo never moves as it cycles. Logos may differ in size
 * from one another.
 * Width is counted in code points, which is right only for glyphs a terminal
 * draws one column wide.
 *
 * @packageDocumentation
 */

import { frameIndex } from './statusline-logo-cycle.js';

/** The select-graphic-rendition parameters that set a colour as ink and as ground. */
interface ColourCodes {
  readonly ink: string;
  readonly ground: string;
}

/** A colour of the fixed 256-colour palette, which a terminal's theme does not remap. */
function fixedColour(index: number): ColourCodes {
  return { ink: `38;5;${index}`, ground: `48;5;${index}` };
}

/**
 * The colours a logo can use.
 *
 * @remarks
 * `text` is the terminal's own text colour, and `green` is its theme's own
 * green. The others are fixed, because a theme's yellow or white can vanish
 * against its background and the statusline cannot learn which background it
 * has. The fixed colours not named `bright` have a contrast ratio of at least
 * 3:1 against both black and white, so they may stand on the terminal's
 * background; on a dark grey one, #1e1e1e, the lowest is `red`, at 3.09:1. The
 * `bright` colours do not, so they are used only as ink on a ground that the
 * logo itself paints.
 */
const COLOURS = {
  text: { ink: '39', ground: '49' },
  green: { ink: '32', ground: '42' },
  fir: fixedColour(28),
  gold: fixedColour(136),
  bark: fixedColour(130),
  frost: fixedColour(67),
  red: fixedColour(160),
  rust: fixedColour(166),
  grey: fixedColour(244),
  brightRed: fixedColour(203),
  brightYellow: fixedColour(227),
  brightBlue: fixedColour(117),
  brightPink: fixedColour(219),
} as const satisfies Readonly<Record<string, ColourCodes>>;

/** The name of a colour a logo can use. */
export type LogoColour = keyof typeof COLOURS;

/** A run of glyphs in one colour, on the terminal's own background unless `ground` is given. */
export interface LogoSpan {
  readonly text: string;
  readonly ink: LogoColour;
  readonly ground?: LogoColour;
}

/** One row of a frame, from left to right. */
export type LogoRow = readonly LogoSpan[];

/** One picture of a logo, from top to bottom. */
export type LogoFrame = readonly LogoRow[];

/** A logo: a name, and the frames it cycles through, one for each redraw. */
export interface Logo {
  readonly name: string;
  readonly frames: readonly [LogoFrame, ...LogoFrame[]];
}

/**
 * The frame a logo shows at a redraw count, wrapping round after the last one.
 *
 * @param logo - The logo.
 * @param counter - The session's redraw count.
 * @returns The frame to paint.
 */
export function frameAt(logo: Logo, counter: number): LogoFrame {
  return logo.frames[frameIndex(logo.frames.length, counter)] ?? logo.frames[0];
}

/**
 * The display width of a row, in columns.
 *
 * @param row - The row.
 * @returns Its number of code points: some glyphs are two UTF-16 units but one column.
 */
export function rowWidth(row: LogoRow): number {
  return row.reduce((width, span) => width + [...span.text].length, 0);
}

/**
 * A row as terminal text. Each span clears earlier styling before it sets its
 * own, and the row ends with a reset, so no colour runs into the text beside it.
 *
 * @param row - The row.
 * @returns The coloured text.
 */
export function paintRow(row: LogoRow): string {
  const spans = row.map(({ text, ink, ground }) => {
    const codes = ground === undefined ? [] : [COLOURS[ground].ground];
    return `\x1b[${['0', COLOURS[ink].ink, ...codes].join(';')}m${text}`;
  });
  return `${spans.join('')}\x1b[0m`;
}
