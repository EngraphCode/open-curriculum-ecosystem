/**
 * A block of prose of a page, cut into the entries that a plan in Turtle holds: one for each heading,
 * paragraph, item of a list and row of a table. What stands between two of them is layout. Joined
 * again, the pieces are the same text, to the letter.
 *
 * @packageDocumentation
 */

export interface Piece {
  readonly before: string;
  readonly text: string;
  readonly after: string;
}

const FENCE = /^ {0,3}(```|~~~)/u;
/** What may stand before the mark of a list, a quotation or a heading. */
const INDENT = /^[\s>]*/u;
const LIST_MARK = /^(?:[-*+]|\d{1,9}[.)])\s+(?:\[[ xX]\]\s+)?(?=\S)/u;
const HEADING_MARK = /^#{1,6}\s+(?=\S)/u;
const ROW = /^\s*\|/u;
const ONLY_LAYOUT = /^[\s|:>*_=-]*$/u;

interface Cutting {
  readonly pieces: { before: string; text: string }[];
  layout: string;
  isOpen: boolean;
}

function start(cutting: Cutting, before: string, text: string, isOpen: boolean): void {
  cutting.pieces.push({ before: cutting.layout + before, text });
  cutting.layout = '';
  cutting.isOpen = isOpen;
}

/** Take a line that opens something by its mark, or say that it has none. */
function takeMarked(cutting: Cutting, line: string): boolean {
  const indent = INDENT.exec(line)?.[0] ?? '';
  const rest = line.slice(indent.length);
  const inList = LIST_MARK.exec(rest)?.[0];
  const mark = inList ?? HEADING_MARK.exec(rest)?.[0];
  if (mark === undefined) {
    return false;
  }
  start(cutting, indent + mark, rest.slice(mark.length), inList !== undefined);
  return true;
}

function takeLine(cutting: Cutting, line: string): void {
  const last = cutting.pieces.at(-1);
  if (ONLY_LAYOUT.test(line)) {
    cutting.layout += line;
    cutting.isOpen = false;
  } else if (takeMarked(cutting, line)) {
    return;
  } else if (ROW.test(line)) {
    start(cutting, '', line, false);
  } else if (cutting.isOpen && last !== undefined) {
    last.text += cutting.layout + line;
    cutting.layout = '';
  } else {
    const rest = line.trimStart();
    start(cutting, line.slice(0, line.length - rest.length), rest, true);
  }
}

/** Cut a text. One with nothing but layout in it is one piece. */
export function cutProse(text: string): readonly Piece[] {
  const cutting: Cutting = { pieces: [], layout: '', isOpen: false };
  const lines = text.split('\n');
  for (let at = 0; at < lines.length; at += 1) {
    cutting.layout += at === 0 ? '' : '\n';
    const line = lines[at] ?? '';
    const fence = FENCE.exec(line)?.[1];
    const length =
      fence === undefined
        ? -1
        : lines.slice(at + 1).findIndex((one) => one.trim().startsWith(fence));
    if (length === -1) {
      takeLine(cutting, line);
    } else {
      start(cutting, '', lines.slice(at, at + length + 2).join('\n'), false);
      at += length + 1;
    }
  }
  return cutting.pieces.length === 0
    ? [{ before: '', text, after: '' }]
    : cutting.pieces.map((piece, index) => ({
        ...piece,
        after: index === cutting.pieces.length - 1 ? cutting.layout : '',
      }));
}
