/**
 * Pure session-shape resolver for the Claude Code statusline.
 *
 * @remarks
 * Answers, from already-gathered values, the one glance question behind the
 * wing: *is a rapid (ArcAngel) channel live for me?*
 *
 * The truth source is deliberately one cheap repo-file read per tick — the
 * experiments-directory listing. The comms corpus is structurally excluded from
 * this path: the statusline ticks constantly and the large-flat-directory scan
 * class has a documented watcher body count. The imperative adapter
 * (`statusline-identity.ts`) gathers the inputs; this module holds no I/O so the
 * semantics are unit-testable over fixture matrices.
 *
 * @packageDocumentation
 */

/**
 * One entry of the experiments-directory listing (ArcAngel rapid channels).
 * `name` is the channel path relative to the experiments directory (so
 * per-pair participant-bearing directory names participate in matching);
 * `mtimeIso` is the file's last-modified instant in ISO 8601 UTC.
 */
export interface ExperimentsEntry {
  readonly name: string;
  readonly mtimeIso: string;
}

/** Inputs for one session-shape resolution; all values explicit, no ambient state. */
export interface SessionShapeInputs {
  /** Own PDR-027 display name (e.g. "Monsoon guards Cirrus"); undefined when identity is unavailable. */
  readonly ownAgentName: string | undefined;
  /** Experiments-directory listing; undefined when the directory is absent or unreadable. */
  readonly experimentsListing: readonly ExperimentsEntry[] | undefined;
  /** The resolution instant, ISO 8601 UTC. */
  readonly nowIso: string;
}

/** Resolved coordination shape for one statusline tick. */
export interface SessionShape {
  /** Whether a rapid channel naming this agent was written within the ARC liveness window. */
  readonly arcActive: boolean;
}

/**
 * How recently an experiments channel must have been written to count as a
 * live ArcAngel channel. Claim freshness has its own per-claim TTL; ARC
 * channels have no recorded TTL, so mtime within this window is the proxy.
 * Thirty minutes covers the observed gap between turns in a live rapid
 * channel without keeping the wing up much past a channel quietening; a
 * false wing for a few minutes is harmless for a glance surface. The
 * comparison is inclusive: a write exactly at the window edge still counts.
 */
const ARC_ACTIVE_WINDOW_SECONDS = 1800;

/**
 * Resolve the session's coordination shape from explicit inputs. An unreadable
 * listing, or a session with no identity to match, reads as no wing.
 */
export function resolveSessionShape(inputs: SessionShapeInputs): SessionShape {
  return {
    arcActive: resolveArcActive(inputs.experimentsListing, inputs.ownAgentName, inputs.nowIso),
  };
}

function resolveArcActive(
  listing: readonly ExperimentsEntry[] | undefined,
  ownAgentName: string | undefined,
  nowIso: string,
): boolean {
  if (listing === undefined || ownAgentName === undefined) {
    return false;
  }
  const ownNeedle = normaliseForFilenameMatch(ownAgentName);
  const nowMs = Date.parse(nowIso);
  return listing.some((entry) => {
    if (!normaliseForFilenameMatch(entry.name).includes(ownNeedle)) {
      return false;
    }
    // Age must fall within [0, window]. A future mtime (clock skew) yields a
    // negative age that would otherwise satisfy `<= window` and raise a false
    // wing; an unparseable mtime yields NaN, which fails both bounds.
    const ageMs = nowMs - Date.parse(entry.mtimeIso);
    return ageMs >= 0 && ageMs <= ARC_ACTIVE_WINDOW_SECONDS * 1000;
  });
}

/**
 * Normalise a display name or channel filename for participant matching:
 * lower-case with every non-alphanumeric run collapsed to a single dash, so
 * "Monsoon guards Cirrus" matches `arc-monsoon-guards-cirrus-and-fern.md`
 * regardless of the separator convention a channel author chose. Substring
 * matching suffices because the per-pair channel convention embeds each
 * participant's PDR-027 display name verbatim in the channel path.
 */
function normaliseForFilenameMatch(value: string): string {
  return value.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-');
}
