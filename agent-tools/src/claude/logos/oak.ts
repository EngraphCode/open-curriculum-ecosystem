/**
 * The Oak acorn logo, the default.
 *
 * @remarks
 * The rows are a faithful conversion of the Oak National Academy acorn SVG via
 * the rasterise → area-coverage → glyph-pack pipeline documented, with its
 * regeneration recipe, in
 * `.agent/research/developer-experience/statusline-logos/statusline-logos.md`:
 * an open acorn cup with an upper-right leaf, a sprout and a rounded base.
 *
 * The mark is a fixed brand asset, held here as verified constants rather than
 * regenerated at build time. Regenerate it from the SVG only if the brand mark
 * itself changes, using the recipe in the research page.
 *
 * @packageDocumentation
 */

import type { Logo, LogoFrame } from '../logo.js';

/** One picture of the mark, painted in the terminal theme's green. */
function inGreen(rows: readonly string[]): LogoFrame {
  return rows.map((text) => [{ text, ink: 'green' }]);
}

/**
 * Five rows by seven columns of braille: the conversion, with two hand-tuned dots
 * for a crisper sprout tip and a sharper lower-left shoulder (owner decision
 * 2026-06-16).
 * Braille patterns (U+2800) have very wide font support.
 *
 * @remarks
 * The first frame is that decided mark. The other three are the same acorn
 * gently varied by a few marginal dots: seeded sampling-offset variants of the
 * conversion, produced offline (seeds 1, 2 and 4) by
 * `.agent/research/developer-experience/statusline-logos/generate-oak-variants.py`.
 */
export const OAK: Logo = {
  name: 'oak',
  frames: [
    inGreen(['⠀⠀⢀⣼⡃⠀⠀', '⢠⡞⠋⢿⡉⠳⣄', '⣿⡀⠀⠈⠳⢦⣿', '⠸⣧⠀⠀⠀⢰⡇', '⠀⠘⠷⣤⡴⠋⠀']),
    inGreen(['⠀⠀⢀⣰⣋⠀⠀', '⢠⡞⠋⢿⡉⠻⣆', '⢿⡄⠀⠈⠛⠶⠽', '⠘⣧⠀⠀⠀⢰⡇', '⠀⠈⠳⣤⡴⠋⠀']),
    inGreen(['⠀⠀⣀⣾⣃⠀⠀', '⣰⠟⠉⣿⡉⢳⣄', '⢯⠀⠀⠈⠳⠶⠿', '⠸⣇⠀⠀⠀⣸⠃', '⠀⠙⠷⣤⡾⠋⠀']),
    inGreen(['⠀⠀⠀⣰⡇⠀⠀', '⢠⡶⠛⢿⡙⠳⣄', '⣿⡀⠀⠈⠳⢤⣽', '⠘⣧⠀⠀⠀⢠⡇', '⠀⠘⢷⣄⣴⠟⠀']),
  ],
};
