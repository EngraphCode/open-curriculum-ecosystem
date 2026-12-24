/**
 * Model to window-size registry for the session-metadata topic.
 *
 * @remarks
 * The number is the auto-compact window that Claude Code gives the model by
 * default, which can be smaller than the model's own context window. Compaction
 * runs a little before that window is full ("On `auto` at 400K, compaction runs
 * at about 367K tokens"), so near the end the share used reads slightly low
 * against the point where the session compacts.
 *
 * Source, read 2026-12-24: Claude Code's model configuration page,
 * https://code.claude.com/docs/en/model-config. The size is keyed on the FULL
 * model id including any variant marker, which the caller supplies; there is no
 * transcript sniffing and no heuristic here. A session whose window was changed
 * (by `/autocompact`, a setting, an environment variable or one of the page's
 * "Sessions that run past 400K by default") has a different size from the one
 * here. For a larger window the share used is overstated, which is the safe
 * direction; for a smaller one it is understated. The table does not hold every
 * id that Claude Code accepts: one that it lacks returns `undefined` and the
 * caller is told, which is truer than a guess.
 *
 * @packageDocumentation
 */

/**
 * "On current models with a native 1M context window, `auto` is 400K, so your
 * session compacts near 400K tokens". The page names them: "the Fable models,
 * Sonnet 5 and later, Haiku 5.5, and Opus 4.7 and later".
 */
const NATIVE_1M_AUTO_COMPACT_WINDOW = 400_000;

const WINDOW_REGISTRY = new Map<string, number>([
  // These models "run with the 1M window by default, with no `[1m]` suffix
  // needed", so the marker changes nothing and both ids of a pair have one size.
  ['claude-fable-5-2', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-fable-5-2[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-fable-5-1', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-fable-5-1[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-fable-5', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-fable-5[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-sonnet-5-6', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-sonnet-5-6[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-sonnet-5-5', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-sonnet-5-5[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-sonnet-5', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-sonnet-5[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-haiku-5-5', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-haiku-5-5[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-opus-5-6', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-opus-5-6[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-opus-5-5', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-opus-5-5[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-opus-5', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-opus-5[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-opus-4-8', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-opus-4-8[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-opus-4-7', NATIVE_1M_AUTO_COMPACT_WINDOW],
  ['claude-opus-4-7[1m]', NATIVE_1M_AUTO_COMPACT_WINDOW],
  // "Opus 4.6 and Sonnet 4.6 reach 1M only through their `[1m]` variant", and
  // without it "compact at the 200K boundary".
  ['claude-opus-4-6', 200_000],
  ['claude-opus-4-6[1m]', 1_000_000],
  ['claude-sonnet-4-6', 200_000],
  ['claude-sonnet-4-6[1m]', 1_000_000],
  // "200K tokens" on https://platform.claude.com/docs/en/models/overview, read
  // 2026-12-24; a model outside the cases above compacts at its context limit.
  ['claude-haiku-4-5-20251001', 200_000],
]);

/**
 * Resolve the default auto-compact window for a full model id.
 *
 * @param model - Full model id including any variant marker (e.g. `[1m]`).
 * @returns The size in tokens, or `undefined` for an unknown model.
 */
export function resolveWindowTokens(model: string): number | undefined {
  return WINDOW_REGISTRY.get(model);
}
