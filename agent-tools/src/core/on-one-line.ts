/**
 * A text as one printed line.
 *
 * @packageDocumentation
 */

/** What breaks a line, moves the cursor, or turns the text after it round. */
const NOT_PRINTED = /[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/gu;

const ESCAPES: ReadonlyMap<string, string> = new Map([
  ['\n', String.raw`\n`],
  ['\r', String.raw`\r`],
  ['\t', String.raw`\t`],
]);

/**
 * A text as one printed line, with each character that would break it escaped, so that no text from
 * outside can put a line of its own into a print.
 */
export function onOneLine(text: string): string {
  return text.replaceAll(
    NOT_PRINTED,
    (character) =>
      ESCAPES.get(character) ?? String.raw`\u{${(character.codePointAt(0) ?? 0).toString(16)}}`,
  );
}
