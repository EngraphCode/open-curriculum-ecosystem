/**
 * A page's lines, each marked as inside a fenced block, a comment or neither.
 *
 * @packageDocumentation
 */

import type { PlanFault } from './types.js';

export interface PageLine {
  readonly text: string;
  /** The block that holds it, or that it opens or closes. No heading stands in one. */
  readonly block: 'fence' | 'comment' | undefined;
}

/** A block that is open, and the line where it opened. */
type OpenBlock = OpenFence | { readonly kind: 'comment'; readonly line: number };

interface OpenFence {
  readonly kind: 'fence';
  readonly line: number;
  readonly marks: string;
  /** How far the text of its list item stands in, which its closing line does too. */
  readonly indent: number;
}

const LIST_ITEM = /^ {0,3}(?:(?:[-+*]|\d{1,9}[.)]) {1,4})+/u;
const FENCE = /^ {0,3}(`{3,}|~{3,})/u;
const COMMENT = /^ {0,3}<!--/u;

/**
 * Mark each line of a page. A block that is never closed is a fault.
 *
 * @param page - the text of the page
 * @param firstLine - the line of the file on which the page starts
 */
export function readPageLines(
  page: string,
  firstLine: number,
): { readonly lines: readonly PageLine[]; readonly faults: readonly PlanFault[] } {
  const lines: PageLine[] = [];
  let open: OpenBlock | undefined;
  for (const [index, text] of splitLines(page).entries()) {
    const next = open === undefined ? openedBy(text, firstLine + index) : afterLine(open, text);
    lines.push({ text, block: (open ?? next)?.kind });
    open = next;
  }
  return { lines, faults: unclosed(open) };
}

function splitLines(page: string): readonly string[] {
  return page === '' ? [] : page.replace(/\n$/u, '').split('\n');
}

function unclosed(open: OpenBlock | undefined): readonly PlanFault[] {
  if (open === undefined) {
    return [];
  }
  const what = open.kind === 'fence' ? 'fenced block' : 'comment';
  const isInItem = open.kind === 'fence' && open.indent > 0;
  const help = isInItem ? ': close it at the indent of its item' : '';
  const message = `Line ${open.line}: the ${what} that opens here is never closed${help}.`;
  return [{ name: 'unclosed-marker', message }];
}

/** The block that a line opens and does not close, on its own or as the start of a list item. */
function openedBy(text: string, line: number): OpenBlock | undefined {
  const [item = ''] = LIST_ITEM.exec(text) ?? [];
  const rest = text.slice(item.length);
  if (COMMENT.test(rest)) {
    return afterLine({ kind: 'comment', line }, rest);
  }
  const [indented = '', marks] = FENCE.exec(rest) ?? [];
  if (marks === undefined || isCodeSpan(marks, rest.slice(indented.length))) {
    return undefined;
  }
  return { kind: 'fence', line, marks, indent: item.length };
}

/** Backticks that open and close on one line hold a span of code, and open no fence. */
function isCodeSpan(marks: string, rest: string): boolean {
  return marks.startsWith('`') && rest.includes('`');
}

/** The block that is still open after a line, given the one that the line stands in. */
function afterLine(open: OpenBlock, text: string): OpenBlock | undefined {
  const closes =
    open.kind === 'comment'
      ? text.lastIndexOf('-->') > text.lastIndexOf('<!--')
      : closesFence(open, text);
  return closes ? undefined : open;
}

function closesFence({ marks, indent }: OpenFence, text: string): boolean {
  const own = text.slice(indent);
  const [, closing = ''] = FENCE.exec(own) ?? [];
  return text.slice(0, indent).trim() === '' && closing.startsWith(marks) && own.trim() === closing;
}
