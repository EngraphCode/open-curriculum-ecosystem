/**
 * Text from a file, made safe for the statusline's lines.
 *
 * @packageDocumentation
 */

/** Control and format characters, and the two that break a line. */
const UNPRINTABLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;

/** The text without what could move the cursor, colour the terminal, break the line or turn it round. */
export function printable(text: string): string {
  return text.replaceAll(UNPRINTABLE, '');
}
