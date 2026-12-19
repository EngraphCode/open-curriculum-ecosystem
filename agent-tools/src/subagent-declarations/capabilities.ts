/**
 * The capability tiers a declaration may name in place of a platform model, and the map that
 * resolves each tier to the model each platform's adapter carries
 * (`.agent/sub-agents/capabilities.json`). A role names how capable an agent it needs; the
 * map names which model is that capable on each platform today, so a model that changes is
 * one line of the map, and the generator re-renders every adapter that names its tier.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import type { SubagentPlatform } from './declaration-scalars.js';
import { firstZodIssue } from './zod-issue.js';

/** The four tiers, most capable first. */
const CAPABILITY_TIERS = ['frontier', 'strong', 'medium', 'light'] as const;

/** A member of {@link CAPABILITY_TIERS}. */
export type Capability = (typeof CAPABILITY_TIERS)[number];

export const capability = z.enum(CAPABILITY_TIERS);

/** The capability map, repo-relative. */
export const CAPABILITIES_PATH = '.agent/sub-agents/capabilities.json';

// A model name as the platforms spell one: the renderers write it raw into YAML and quoted
// into TOML, so a character either form would need escaped, or read otherwise, is refused.
const model = z
  .string()
  .regex(/^[\w.:-]+$/u, 'a model name: letters, digits and the characters . _ : - only');

// One model per platform the estate renders; `CapabilityModels` is keyed by the platform enum,
// so a platform added there fails to compile here until this shape names it.
const platformModels = z.object({ claude: model, codex: model }).strict();

const capabilityMap = z
  .object({
    frontier: platformModels,
    strong: platformModels,
    medium: platformModels,
    light: platformModels,
  })
  .strict();

/** Each tier's model on each platform. */
export type CapabilityModels = Readonly<
  Record<Capability, Readonly<Record<SubagentPlatform, string>>>
>;

/**
 * Parse the capability map's text.
 *
 * @param text - The full text of {@link CAPABILITIES_PATH}.
 * @returns The map, or the refusal naming the file and the first offending path.
 */
export function parseCapabilities(text: string): Result<CapabilityModels, string> {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error: unknown) {
    return err(
      `${CAPABILITIES_PATH}: not JSON (${error instanceof Error ? error.message : String(error)})`,
    );
  }
  const parsed = capabilityMap.safeParse(value);
  return parsed.success
    ? ok(parsed.data)
    : err(`${CAPABILITIES_PATH}: ${firstZodIssue(parsed.error, 'invalid map')}`);
}
