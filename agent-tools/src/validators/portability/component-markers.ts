/**
 * The marker lines that set a component's copy off in a sub-agent definition
 * (`component-copies.ts`), read as pairs: each opening line matched with the close after it,
 * and every line that has no match named as a fault. A marker is its whole line, outside every
 * code fence; anything else that looks like one is the definition's own text.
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
  /** One for each marker with no match, naming its line counted from 1. */
  readonly faults: readonly string[];
  /** Whether a code fence is still open where the text ends. */
  readonly fenceLeftOpen: boolean;
}

/** Each line outside every code fence with its index, and whether a fence is open at the end. */
function outsideFences(lines: readonly string[]): {
  readonly outside: readonly (readonly [index: number, line: string])[];
  readonly fenceLeftOpen: boolean;
} {
  const outside: [number, string][] = [];
  let fence: string | undefined;
  for (const [index, line] of lines.entries()) {
    if (fence !== undefined) {
      fence = closesFence(fence, line) ? undefined : fence;
      continue;
    }
    fence = fenceOpenerOf(line)?.delimiter;
    if (fence === undefined) {
      outside.push([index, line]);
    }
  }
  return { outside, fenceLeftOpen: fence !== undefined };
}

/** The component whose copy a line starts; undefined when it starts none. */
function openedComponent(line: string): string | undefined {
  return OPENING_MARKER.exec(line)?.groups?.component;
}

/** Read the marker lines of a text, given as its lines. */
export function readComponentMarkers(lines: readonly string[]): ComponentMarkers {
  const { outside, fenceLeftOpen } = outsideFences(lines);
  const pairs: ComponentPair[] = [];
  const faults: string[] = [];
  let open: Omit<ComponentPair, 'closing'> | undefined;
  for (const [index, line] of outside) {
    const component = openedComponent(line);
    if (component !== undefined) {
      if (open !== undefined) {
        faults.push(
          `line ${index + 1}: a component opens before the one opened at line ${open.opening + 1} is closed; write ${CLOSING_MARKER} where that copy ends`,
        );
      }
      open = { component, opening: index };
    } else if (line === CLOSING_MARKER) {
      if (open === undefined) {
        faults.push(`line ${index + 1}: closes a component that no line opens`);
      } else {
        pairs.push({ ...open, closing: index });
      }
      open = undefined;
    }
  }
  if (open !== undefined) {
    faults.push(
      `line ${open.opening + 1}: the component opened here is never closed; write ${CLOSING_MARKER} where its copy ends`,
    );
  }
  return { pairs, faults, fenceLeftOpen };
}
