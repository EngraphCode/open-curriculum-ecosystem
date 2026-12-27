/**
 * The declaration a sub-agent template carries in its frontmatter.
 *
 * A template under `.agent/sub-agents/templates/` is the canonical role; its adapters on
 * each platform (`.claude/agents/<name>.md` and `.codex/agents/<name>.toml` with its
 * `.codex/config.toml` registration) are thin pointers back to it that carry the description
 * and each platform's fields, save a Claude adapter whose body is the template's own System
 * prompt block (`claude-fields.ts`). The declaration is the one source for every adapter: the
 * generator (closure item 6, 2b-ii; `render-subagent-adapters.ts`) renders the Claude and
 * Codex adapters under `pnpm portability:fix` and `pnpm portability:check`
 * recomputes them, the Codex registry's blocks too (`render-codex-registry.ts`), so none is
 * edited by hand.
 *
 * Two shapes, never both: a ROLE declares one description and, only where a platform's
 * fields deviate from the estate's defaults, those fields; a FAN-OUT (the cricket templates)
 * declares no description of its own and a list of VARIANTS, each an adapter in its own
 * name with every platform field written out and the platform-specific prose its adapters
 * carry, because the variants differ by design (the owner's dual-scale label per platform
 * and per effort) and are never flattened (Director's ruling, 2026-09-14). One variant may
 * instead extend another of its template and say only what it adds (`variant-extension.ts`);
 * it is resolved here, so whatever reads a declaration sees every variant whole.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { capability, CAPABILITIES_PATH, type Capability } from './capabilities.js';
import { roleClaudeFields, type ClaudeFields } from './claude-fields.js';
import {
  SUBAGENT_PLATFORMS,
  line,
  platform,
  type SubagentPlatform,
} from './declaration-scalars.js';
import {
  codexFields,
  variantSchema,
  type CodexFields,
  type SubagentVariant,
} from './variant-schema.js';
import { withExtensionsResolved } from './variant-extension.js';
import { firstZodIssue } from './zod-issue.js';

/**
 * What a declaration of either shape may say of its own file, at its top level: the kind of file
 * and the role of its agent. No adapter carries them. Both are optional to whoever reads a
 * declaration; `pnpm subagents:check` asks for each, and holds it to its home.
 */
const fileFields = {
  /** The label of the kind of file, from `.agent/ontologies/agent-files/agent-files.ttl`. */
  node: line.optional(),
  /** The role that the register gives the definition. */
  role: line.optional(),
};

const roleSchema = z
  .object({
    ...fileFields,
    description: line,
    platforms: z.array(platform).min(1).optional(),
    /** The capability tier that sets the model on every platform, in place of a platform model. */
    capability: capability.optional(),
    claude: roleClaudeFields.optional(),
    codex: codexFields.optional(),
  })
  .strict();

const fanOutSchema = z.object({ ...fileFields, variants: z.array(variantSchema).min(1) }).strict();

/** The platform blocks a role or a variant may carry, checked against its `platforms`. */
const BLOCKS = SUBAGENT_PLATFORMS;

/** A block for a platform the declaration does not list, or a platform listed twice. */
function platformIssue(
  declared: readonly SubagentPlatform[] | undefined,
  blocks: Partial<Record<(typeof BLOCKS)[number], unknown>>,
): string | undefined {
  if (declared === undefined) {
    return undefined;
  }
  if (new Set(declared).size !== declared.length) {
    return 'platforms: listed twice';
  }
  const stray = BLOCKS.find((block) => blocks[block] !== undefined && !declared.includes(block));
  return stray === undefined ? undefined : `${stray}: a block for a platform not in platforms`;
}

/** Whether a name is the template's own, or the template's with a word before or after it. */
function isVariantName(name: string, variant: string): boolean {
  return variant === name || variant.startsWith(`${name}-`) || variant.endsWith(`-${name}`);
}

/** A variant whose name does not hold its template's, or whose blocks are off its platforms. */
function variantIssue(name: string, variant: SubagentVariant): string | undefined {
  if (!isVariantName(name, variant.name)) {
    return `variants: "${variant.name}" is not a variant of ${name} (its name is not "${name}", and neither starts with "${name}-" nor ends with "-${name}")`;
  }
  const issue = platformIssue(variant.platforms, variant);
  return issue === undefined ? undefined : `variants: ${variant.name}: ${issue}`;
}

/** The kind and the role that a declaration of either shape may say. */
interface FileFields {
  readonly node?: string;
  readonly role?: string;
}

/** A role: one adapter per platform under the template's own name. */
export interface RoleDeclaration extends FileFields {
  readonly kind: 'role';
  readonly name: string;
  readonly description: string;
  /** The platforms carrying an adapter; every platform when absent. */
  readonly platforms?: readonly SubagentPlatform[];
  /** The capability tier whose model `capabilities.json` gives each platform's adapter. */
  readonly capability?: Capability;
  readonly claude?: ClaudeFields;
  readonly codex?: CodexFields;
  /**
   * The template's System prompt block, verbatim: the Claude adapter's body in place of the
   * pointer. Never written in the frontmatter; the reader (`read-subagent-declaration.ts`)
   * takes it from the template exactly when the Claude block's `body` names it.
   */
  readonly systemPrompt?: string;
}

/** A fan-out: one adapter per platform under each variant's name, which may be the template's. */
export interface FanOutDeclaration extends FileFields {
  readonly kind: 'fan-out';
  readonly name: string;
  readonly variants: readonly SubagentVariant[];
}

export type SubagentDeclaration = RoleDeclaration | FanOutDeclaration;

/**
 * Parse a template's frontmatter value into a declaration.
 *
 * @param name - The template's basename without `.md`.
 * @param frontmatter - The parsed YAML value (unknown at the boundary).
 * @returns The declaration, or the schema's first refusal.
 */
export function parseSubagentDeclaration(
  name: string,
  frontmatter: unknown,
): Result<SubagentDeclaration, string> {
  // The shape is chosen by the presence of `variants` before parsing, so a refusal names
  // the offending key's path instead of the union's pathless "invalid input".
  const isFanOut =
    typeof frontmatter === 'object' && frontmatter !== null && 'variants' in frontmatter;
  const parsed = (isFanOut ? fanOutSchema : roleSchema).safeParse(frontmatter);
  if (!parsed.success) {
    return err(`${name}: ${firstZodIssue(parsed.error, 'invalid declaration')}`);
  }
  if ('variants' in parsed.data) {
    return fanOut(name, parsed.data);
  }
  const issue =
    platformIssue(parsed.data.platforms, parsed.data) ?? capabilityModelIssue('', parsed.data);
  return issue === undefined
    ? ok({ kind: 'role', name, ...parsed.data })
    : err(`${name}: ${issue}`);
}

/** The fan-out with every variant whole, or the first binding it breaks. */
function fanOut(
  name: string,
  data: z.infer<typeof fanOutSchema>,
): Result<FanOutDeclaration, string> {
  const duplicate = duplicateVariantIssue(data.variants);
  if (duplicate !== undefined) {
    return err(`${name}: ${duplicate}`);
  }
  const variants = withExtensionsResolved(data.variants);
  if (!variants.ok) {
    return err(`${name}: ${variants.error}`);
  }
  const issue = variants.value
    .map(
      (variant, index) =>
        variantIssue(name, variant) ?? capabilityModelIssue(`variants.${String(index)}.`, variant),
    )
    .find(Boolean);
  return issue === undefined
    ? ok({ kind: 'fan-out', name, ...data, variants: variants.value })
    : err(`${name}: ${issue}`);
}

/** A variant name declared twice, naming the second by its index; a generator keyed by name could carry only one. */
function duplicateVariantIssue(variants: readonly { readonly name: string }[]): string | undefined {
  const seen = new Map<string, number>();
  for (const [index, variant] of variants.entries()) {
    const first = seen.get(variant.name);
    if (first !== undefined) {
      return `variants.${String(index)}.name: "${variant.name}" duplicates variants.${String(first)}`;
    }
    seen.set(variant.name, index);
  }
  return undefined;
}

/** What a capability beside a platform model breaks: the model would have two sources. */
const CAPABILITY_AND_MODEL = `names a capability, which sets the model on every platform (${CAPABILITIES_PATH}), and a platform model; declare one or the other`;

/** The path of the platform model a declaration naming a capability also declares, if any. */
export function capabilityModelIssue(
  where: string,
  declared: {
    readonly capability?: Capability;
    readonly claude?: { readonly model?: string };
    readonly codex?: { readonly model?: string };
  },
): string | undefined {
  if (declared.capability === undefined) {
    return undefined;
  }
  const block = BLOCKS.find((platform) => declared[platform]?.model !== undefined);
  return block === undefined ? undefined : `${where}${block}.model: ${CAPABILITY_AND_MODEL}`;
}
