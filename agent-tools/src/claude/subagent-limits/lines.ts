/**
 * The lines of a file that is read in pieces, so that never more of it is held than one line.
 *
 * @packageDocumentation
 */

/** Go through the lines of a file, in order; false where the file cannot be read. */
export type EachLine = (path: string, take: (line: string) => void) => boolean;

const NEW_LINE = 0x0a;
const PIECE_BYTES = 65_536;

/**
 * Give each line of what is read.
 *
 * @param read - Fills a buffer from where it last stopped, and gives how many bytes: 0 at the end.
 * @param take - Is given each line without its end, as a string of its own that keeps no piece alive.
 * @param pieceBytes - How much is read at a time.
 */
export function linesOf(
  read: (piece: Buffer) => number,
  take: (line: string) => void,
  pieceBytes = PIECE_BYTES,
): void {
  const piece = Buffer.alloc(pieceBytes);
  // What was read of a line that goes on in the next piece. Bytes, since a character may be cut too.
  let begun: Buffer[] = [];
  for (let size = read(piece); size > 0; size = read(piece)) {
    const filled = piece.subarray(0, size);
    let from = 0;
    for (let end = filled.indexOf(NEW_LINE); end !== -1; end = filled.indexOf(NEW_LINE, from)) {
      const rest = filled.subarray(from, end);
      take((begun.length === 0 ? rest : Buffer.concat([...begun, rest])).toString('utf8'));
      begun = [];
      from = end + 1;
    }
    if (from < size) {
      begun.push(Buffer.from(filled.subarray(from)));
    }
  }
  if (begun.length > 0) {
    take(Buffer.concat(begun).toString('utf8'));
  }
}
