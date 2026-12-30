/**
 * Strings that keep no other string in memory.
 *
 * @packageDocumentation
 */

/**
 * Copy a string that was cut from a longer one. The engine may keep the whole of the longer one alive
 * for as long as the piece is held.
 */
export function ownString(piece: string): string {
  return Buffer.from(piece, 'utf16le').toString('utf16le');
}
