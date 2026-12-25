/**
 * How much of a text fits in the window, for the statusline's lines.
 *
 * @remarks
 * Claude Code cuts off what is too long for the window. A line that holds a text
 * of any length measures it here and cuts it short itself, so that it shows that
 * something is missing.
 *
 * @packageDocumentation
 */

const CUT = '…';
/** Columns of the window that Claude Code's own documentation leaves free. */
const MARGIN = 4;
/** From here on a character may take two columns, so each is counted as two. */
const FIRST_WIDE_CODE_POINT = 0x11_00;

/** The columns that a line may take; without a width that can be used, any number. */
export function roomFor(columns: string | undefined): number {
  const width = Number(columns);
  return Number.isInteger(width) && width > 0 ? width - MARGIN : Number.POSITIVE_INFINITY;
}

/** The start of a text in so many columns, its mark of a cut included. */
export function cutTo(text: string, room: number): string {
  let start = '';
  for (const character of text) {
    if (widthOf(start + character) + CUT.length > room) {
      break;
    }
    start += character;
  }
  return start.trimEnd() + CUT;
}

/** The most columns that a text can take; the mark of a cut takes one. */
export function widthOf(text: string): number {
  return [...text].reduce((width, character) => width + (isNarrow(character) ? 1 : 2), 0);
}

function isNarrow(character: string): boolean {
  return character === CUT || (character.codePointAt(0) ?? 0) < FIRST_WIDE_CODE_POINT;
}
