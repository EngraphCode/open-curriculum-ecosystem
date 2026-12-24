/**
 * A page's lines, each marked as inside a fenced block, a comment or a
 * generated list.
 *
 * @packageDocumentation
 */

import type { PlanFault } from './types.js';

export interface PageLine {
  readonly text: string;
  /** Its place in the file, counted from 1. */
  readonly number: number;
  /** The block that holds it, or that it opens or closes. No heading stands in one. */
  readonly block: 'fence' | 'comment' | undefined;
  /** Between the two markers of a generated list. */
  readonly generated: boolean;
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

interface Marker {
  readonly kind: string;
  readonly line: number;
}

/** Words may follow the name of a marker, up to the end of its comment and of its line. */
const MARKER = /^<!--\s*generated:(start|end)(?=\s|-->)/iu;
const LIST_ITEM = /^ {0,3}(?:(?:[-+*]|\d{1,9}[.)]) {1,4})+/u;
const FENCE = /^ {0,3}(`{3,}|~{3,})/u;
const COMMENT = /^ {0,3}<!--/u;

/**
 * Mark each line of a page. The marker lines themselves are left out. A marker
 * without its partner is a fault, and so is a block that is never closed.
 *
 * @param page - the text of the page
 * @param firstLine - the line of the file on which the page starts
 */
export function readPageLines(
  page: string,
  firstLine: number,
): { readonly lines: readonly PageLine[]; readonly faults: readonly PlanFault[] } {
  const lines: PageLine[] = [];
  const markers: Marker[] = [];
  let open: OpenBlock | undefined;
  for (const [index, text] of splitLines(page).entries()) {
    const number = firstLine + index;
    const marker = markerIn(text, number, open);
    if (marker === undefined) {
      const next = open === undefined ? openedBy(text, number) : afterLine(open, text);
      const block = (open ?? next)?.kind;
      lines.push({ text, number, block, generated: markers.at(-1)?.kind === 'start' });
      open = next;
    } else {
      markers.push(marker);
    }
  }
  return { lines, faults: [...unclosed(open), ...unpaired(markers)] };
}

function splitLines(page: string): readonly string[] {
  return page === '' ? [] : page.replace(/\n$/u, '').split('\n');
}

/** A marker in an open block is part of that block's text. */
function markerIn(text: string, line: number, open: OpenBlock | undefined): Marker | undefined {
  const trimmed = text.trim();
  const [, kind] = MARKER.exec(trimmed) ?? [];
  const isWhole = trimmed.endsWith('-->') && !trimmed.slice(0, -'-->'.length).includes('-->');
  return kind !== undefined && isWhole && open === undefined
    ? { kind: kind.toLowerCase(), line }
    : undefined;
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

/** Name the first marker that is out of its turn, or the last where its end is missing. */
function unpaired(markers: readonly Marker[]): readonly PlanFault[] {
  const outOfTurn = markers.find(({ kind }, index) => kind !== (index % 2 === 0 ? 'start' : 'end'));
  const wrong = outOfTurn ?? (markers.length % 2 === 0 ? undefined : markers.at(-1));
  if (wrong === undefined) {
    return [];
  }
  const rule = 'each generated:start needs one generated:end after it, and none stands in another';
  return [{ name: 'unclosed-marker', message: `Line ${wrong.line}: ${rule}.` }];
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
