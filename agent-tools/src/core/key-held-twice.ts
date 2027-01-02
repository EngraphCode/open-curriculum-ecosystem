/**
 * A key written twice in one object of a JSON text.
 *
 * `JSON.parse` keeps the last and says nothing, so what the first said is lost.
 *
 * @packageDocumentation
 */

import { visit } from 'jsonc-parser';

/** The first key that one object of the text holds twice, at any depth. The text is JSON. */
export function keyHeldTwice(text: string): string | undefined {
  const open: Set<string>[] = [];
  let twice: string | undefined;
  visit(text, {
    onObjectBegin: () => {
      open.push(new Set());
    },
    onObjectProperty: (key) => {
      const keys = open.at(-1);
      twice ??= keys?.has(key) === true ? key : undefined;
      keys?.add(key);
    },
    onObjectEnd: () => {
      open.pop();
    },
  });
  return twice;
}
