/**
 * Coordination-indicator formatting for the Claude Code statusline.
 *
 * @remarks
 * Owns the identity segment, the ArcAngel wing and the here-or-away icon,
 * separated from the layout composition in `statusline-render.ts` so each file
 * holds one concern.
 * Holds no I/O: it formats from an already-resolved {@link SessionShape}.
 *
 * @packageDocumentation
 */

import { MAGENTA, RESET } from './statusline-ansi.js';
import { type PresenceShown } from './statusline-presence.js';
import { type SessionShape } from './statusline-session-shape.js';
import { cutTo, widthOf } from './statusline-width.js';

/** The ArcAngel wing (a feather). ASCII fallback if a font regresses: `[A]`. */
const ARC_WING = '\u{1FAB6}';

/** Whether the person is taken to be at this computer. In words if a font regresses: `here`, `away`, `?`. */
const PRESENCE_ICONS = {
  here: '\u{1F4BB}',
  away: '\u{1F6B6}',
  'no answer': '\u{2754}',
} as const satisfies Record<PresenceShown, string>;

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
 * Format the ArcAngel wing and the here-or-away icon as one segment. The wing is
 * absent when no rapid channel is live for this session or no shape was
 * resolved; the segment is absent when both are.
 */
export function formatSessionIndicators(
  shape: SessionShape | undefined,
  presence: PresenceShown | undefined,
): string | undefined {
  const wing = shape?.arcActive === true ? ARC_WING : undefined;
  const icon = presence === undefined ? undefined : PRESENCE_ICONS[presence];
  const indicators = [wing, icon].filter((glyph) => glyph !== undefined).join(' ');
  return indicators.length === 0 ? undefined : indicators;
}
