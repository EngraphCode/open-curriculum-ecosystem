/**
 * The marker lines that set a component's copy off in a sub-agent definition
 * (`component-copies.ts`), read as pairs: each opening line matched with the close after it,
 * and every line that has no match named as a fault. A marker is its whole line. In a code
 * fence it is the definition's own text, but for one place: between an opening line and its
 * close it is a fault, because where that copy ends is then not known.
 *
 * @packageDocumentation
 */

import { closesFence, fenceOpenerOf } from '../../core/markdown/fence-line.js';

const OPENING_MARKER = /^<!-- component: (?<component>\S+) -->$/u;

/** The line that ends a copy. */
export const CLOSING_MARKER = '<!-- /component -->';

/** The line that starts a component's copy. */
export function openingMarker(component: string): string {
  return `<!-- component: ${component} -->`;
}

/** One copy: its component and the indexes of its two marker lines, counted from 0. */
export interface ComponentPair {
  readonly component: string;
  readonly opening: number;
  readonly closing: number;
}

/** What a text's marker lines say. */
export interface ComponentMarkers {
  /** The matched pairs, in order; none overlaps another. */
  readonly pairs: readonly ComponentPair[];
  /** One for each marker line at fault, naming its line counted from 1. */
  readonly faults: readonly string[];
  /** Whether a code fence is still open where the text ends. */
  readonly fenceLeftOpen: boolean;
}

/** A marker line: its index, the component it opens (none for a close), and if a fence holds it. */
interface MarkerLine {
  readonly index: number;
  readonly component: string | undefined;
  readonly fenced: boolean;
}

/** The component whose copy a line starts; undefined when it starts none. */
function openedComponent(line: string): string | undefined {
  return OPENING_MARKER.exec(line)?.groups?.component;
}

/** Whether a line has the form of a marker line, in a code fence or out of one. */
export function isMarkerLine(line: string): boolean {
  return line === CLOSING_MARKER || openedComponent(line) !== undefined;
}

/** Every marker line, in a code fence or out of one, and whether a fence is open at the end. */
function markerLines(lines: readonly string[]): {
  readonly markers: readonly MarkerLine[];
  readonly fenceLeftOpen: boolean;
} {
  const markers: MarkerLine[] = [];
  let fence: string | undefined;
  for (const [index, line] of lines.entries()) {
    if (isMarkerLine(line)) {
      markers.push({ index, component: openedComponent(line), fenced: fence !== undefined });
    } else if (fence === undefined) {
      fence = fenceOpenerOf(line)?.delimiter;
    } else if (closesFence(fence, line)) {
      fence = undefined;
    }
  }
  return { markers, fenceLeftOpen: fence !== undefined };
}

type OpenCopy = Omit<ComponentPair, 'closing'>;

/** What is wrong with a marker line, given the copy that is open there; undefined for nothing. */
function markerFault(
  { index, component, fenced }: MarkerLine,
  open: OpenCopy | undefined,
): string | undefined {
  const line = `line ${index + 1}`;
  if (open === undefined) {
    return component === undefined
      ? `${line}: closes a component that no line opens; take the line out, or write the opening line above the copy`
      : undefined;
  }
  if (fenced) {
    return `${line}: a marker line sits in a code fence inside the copy of ${open.component} opened at line ${open.opening + 1}; close the fence, or write ${CLOSING_MARKER} where that copy ends, or take the line out`;
  }
  return component === undefined
    ? undefined
    : `${line}: the component ${component} opens before ${open.component}, opened at line ${open.opening + 1}, is closed; write ${CLOSING_MARKER} where that copy ends`;
}

/** The copy that is open after a marker line: the one it opens, or none after a close. */
function openAfter({ index, component }: MarkerLine): OpenCopy | undefined {
  return component === undefined ? undefined : { component, opening: index };
}

/** Read the marker lines of a text, given as its lines. */
export function readComponentMarkers(lines: readonly string[]): ComponentMarkers {
  const { markers, fenceLeftOpen } = markerLines(lines);
  const pairs: ComponentPair[] = [];
  const faults: string[] = [];
  let open: OpenCopy | undefined;
  for (const marker of markers) {
    if (marker.fenced && open === undefined) {
      continue;
    }
    const fault = markerFault(marker, open);
    if (fault !== undefined) {
      faults.push(fault);
    } else if (open !== undefined) {
      pairs.push({ ...open, closing: marker.index });
    }
    if (marker.fenced) {
      // Which later line ends this copy is not known, so nothing after it is read.
      return { pairs, faults, fenceLeftOpen };
    }
    open = openAfter(marker);
  }
  if (open !== undefined) {
    faults.push(
      `line ${open.opening + 1}: the component ${open.component}, opened here, is never closed; write ${CLOSING_MARKER} where its copy ends`,
    );
  }
  return { pairs, faults, fenceLeftOpen };
}
