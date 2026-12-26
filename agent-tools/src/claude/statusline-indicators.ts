/**
 * Coordination-indicator formatting for the Claude Code statusline.
 *
 * @remarks
 * Owns the identity segment and the ArcAngel wing, separated from the layout
 * composition in `statusline-render.ts` so each file holds one concern.
 * Holds no I/O: it formats from an already-resolved {@link SessionShape}.
 *
 * @packageDocumentation
 */

import { MAGENTA, RESET } from './statusline-ansi.js';
import { type SessionShape } from './statusline-session-shape.js';
import { cutTo, widthOf } from './statusline-width.js';

/** The ArcAngel wing (a feather). ASCII fallback if a font regresses: `[A]`. */
const ARC_WING = '\u{1FAB6}';

/** The fewest columns in which a cut name still shows anything: one letter and the mark of the cut. */
const LEAST_CUT_NAME = 2;

/**
 * Format the identity segment as `<name> (<session_id_prefix>)`.
 * The prefix is the cross-repo join key (names are per-estate derivations —
 * inter-Practice protocol, identity-display clause); a missing prefix renders
 * `unknown` per PDR-027 rather than dropping silently. Undefined identity drops
 * the whole segment. Deliberate MCP-145 hold-out: a single-identity view renders the
 * bare join key, never the display token — nothing to disambiguate, and the
 * operator's paste value must be the join key.
 *
 * @param room - The columns that the segment may take; the name is cut short to
 *   fit, and where not even its start fits, the prefix goes.
 */
export function formatIdentity(
  identity: string | undefined,
  identityPrefix: string | undefined,
  room: number,
): string | undefined {
  if (identity === undefined) {
    return undefined;
  }
  const prefix = ` (${identityPrefix ?? 'unknown'})`;
  const nameRoom = room - widthOf(prefix);
  if (widthOf(identity) <= nameRoom) {
    return `${MAGENTA}${identity}${prefix}${RESET}`;
  }
  return nameRoom < LEAST_CUT_NAME
    ? `${MAGENTA}${cutTo(identity, room)}${RESET}`
    : `${MAGENTA}${cutTo(identity, nameRoom)}${prefix}${RESET}`;
}

/**
 * Format the ArcAngel wing, or undefined when no rapid channel is live for this
 * session or no shape was resolved.
 */
export function formatSessionIndicators(shape: SessionShape | undefined): string | undefined {
  return shape?.arcActive === true ? ARC_WING : undefined;
}
