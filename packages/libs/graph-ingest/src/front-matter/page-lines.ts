/**
 * A page's lines, each marked as inside a fenced block or a generated list.
 *
 * @packageDocumentation
 */

import type { PlanFault } from './types.js';

export interface PageLine {
  readonly text: string;
  /** In a fenced block, or one of the two lines that fence it. */
  readonly fenced: boolean;
  /** Between the two markers of a generated list. */
  readonly generated: boolean;
}

const START = '<!-- generated:start -->';
const END = '<!-- generated:end -->';
const UNPAIRED: PlanFault = {
  name: 'unclosed-marker',
  message: `Each ${START} needs one ${END} after it, and none stands inside another.`,
};
const FENCE = /^ {0,3}(`{3,}|~{3,})/u;

/**
 * Mark each line of a page. The marker lines themselves are left out, and a
 * marker without its partner is a fault.
 */
export function readPageLines(page: string): {
  readonly lines: readonly PageLine[];
  readonly faults: readonly PlanFault[];
} {
  const lines: PageLine[] = [];
  const markers: string[] = [];
  let fence: string | undefined;
  for (const text of splitLines(page)) {
    const marker = fence === undefined ? markerOf(text) : undefined;
    if (marker === undefined) {
      const next = fenceAfter(fence, text);
      const fenced = (fence ?? next) !== undefined;
      lines.push({ text, fenced, generated: markers.at(-1) === START });
      fence = next;
    } else {
      markers.push(marker);
    }
  }
  return { lines, faults: arePaired(markers) ? [] : [UNPAIRED] };
}

function splitLines(page: string): readonly string[] {
  return page === '' ? [] : page.replace(/\n$/u, '').split('\n');
}

function arePaired(markers: readonly string[]): boolean {
  const alternate = markers.every((marker, index) => marker === (index % 2 === 0 ? START : END));
  return alternate && markers.length % 2 === 0;
}

function markerOf(text: string): string | undefined {
  const trimmed = text.trim();
  return trimmed === START || trimmed === END ? trimmed : undefined;
}

/** The fence that is open after a line, given the one that was open before it. */
function fenceAfter(open: string | undefined, text: string): string | undefined {
  const [indented = '', marks] = FENCE.exec(text) ?? [];
  if (marks === undefined) {
    return open;
  }
  const rest = text.slice(indented.length);
  if (open === undefined) {
    return isCodeSpan(marks, rest) ? undefined : marks;
  }
  return marks.startsWith(open) && rest.trim() === '' ? undefined : open;
}

/** Backticks that open and close on one line hold a span of code, and open no fence. */
function isCodeSpan(marks: string, rest: string): boolean {
  return marks.startsWith('`') && rest.includes('`');
}
