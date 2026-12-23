/**
 * Text as a shell given it would read it, quoted text included: a continued
 * line is joined, a written-out newline ends a command, and quoting, comment,
 * expansion and input characters are read as blanks.
 */
export function asGivenText(text: string): string {
  return text
    .replaceAll('\\\n', ' ')
    .replaceAll(String.raw`\n`, '\n')
    .replaceAll(/['"`\\#$<]/gu, ' ');
}
