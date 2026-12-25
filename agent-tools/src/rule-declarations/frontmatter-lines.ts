/**
 * The line that opens and closes a frontmatter block, shared by the rule and sub-agent
 * declaration readers and the renderers that write a block, and the text that follows a block.
 *
 * @packageDocumentation
 */

/** The line that opens and closes a frontmatter block. */
export const FRONTMATTER_FENCE_LINE = '---';

/**
 * A file's text without its frontmatter block and the empty line after it.
 *
 * @param text - The file's whole text.
 * @returns The text after the block, or the whole text where no block opens on its first line,
 *   or where the block never closes.
 */
export function withoutFrontmatter(text: string): string {
  const lines = text.split('\n');
  const closing =
    lines[0] === FRONTMATTER_FENCE_LINE ? lines.indexOf(FRONTMATTER_FENCE_LINE, 1) : -1;
  if (closing === -1) {
    return text;
  }
  const after = lines.slice(closing + 1);
  return (after[0] === '' ? after.slice(1) : after).join('\n');
}
