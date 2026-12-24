/**
 * Put one member into an object or a list in JSON text, or take one out, and touch no other text.
 *
 * @remarks
 * `jsonc-parser` finds the places. Its own `modify` is not used, because it lays out the lines beside
 * the edit again.
 *
 * @packageDocumentation
 */

import { findNodeAtLocation, parseTree, type JSONPath, type Node } from 'jsonc-parser';

/**
 * Add a member at the end of the object or list at `container`.
 *
 * @param key - The member's name in an object; `undefined` in a list.
 * @returns The new text, or `undefined` when there is no such object or list.
 */
export function insertMember(
  text: string,
  container: JSONPath,
  key: string | undefined,
  value: unknown,
): string | undefined {
  const node = nodeAt(text, container);
  if (node === undefined) {
    return undefined;
  }
  const layout = layoutOf(text);
  const last = node.children?.at(-1);
  const outer = indentAt(text, node.offset);
  const inner = last === undefined ? outer + layout.indent : indentAt(text, last.offset);
  const lines = JSON.stringify(value, undefined, layout.indent).split('\n');
  const name = key === undefined ? '' : `${JSON.stringify(key)}: `;
  const lineStart = `${layout.eol}${inner}`;
  const member = `${lineStart}${name}${lines.join(lineStart)}`;
  return last === undefined
    ? splice(text, node.offset + 1, endOf(node) - 1, `${member}${layout.eol}${outer}`)
    : splice(text, endOf(last), endOf(last), `,${member}`);
}

/**
 * Take out the member at `path`, with the comma that parted it from its neighbour.
 *
 * @returns The new text, or `undefined` when there is no such member.
 */
export function removeMember(text: string, path: JSONPath): string | undefined {
  const value = nodeAt(text, path);
  const member = value?.parent?.type === 'property' ? value.parent : value;
  const container = member?.parent;
  if (member === undefined || container === undefined) {
    return undefined;
  }
  const [from, to] = spanToRemove(member, container);
  return splice(text, from, to, '');
}

/** From where to where the text goes: with the comma before it, or after it if it is the first. */
function spanToRemove(member: Node, container: Node): readonly [from: number, to: number] {
  const siblings = container.children ?? [];
  const index = siblings.indexOf(member);
  const before = siblings[index - 1];
  if (before !== undefined) {
    return [endOf(before), endOf(member)];
  }
  const after = siblings[index + 1];
  return after === undefined
    ? [container.offset + 1, endOf(container) - 1]
    : [member.offset, after.offset];
}

function nodeAt(text: string, path: JSONPath): Node | undefined {
  const root = parseTree(text);
  return root === undefined ? undefined : findNodeAtLocation(root, path);
}

function endOf(node: Node): number {
  return node.offset + node.length;
}

function splice(text: string, from: number, to: number, content: string): string {
  return `${text.slice(0, from)}${content}${text.slice(to)}`;
}

/** The blank space that begins the line of a place. */
function indentAt(text: string, offset: number): string {
  const line = text.slice(text.lastIndexOf('\n', offset - 1) + 1, offset);
  return /^[ \t]*/.exec(line)?.[0] ?? '';
}

/** The file's own indentation and line ends, taken from its first indented line. */
function layoutOf(text: string): { readonly indent: string; readonly eol: string } {
  return {
    indent: /\n([ \t]+)\S/.exec(text)?.[1] ?? '  ',
    eol: text.includes('\r\n') ? '\r\n' : '\n',
  };
}
