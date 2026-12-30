/**
 * What one adapter renders from, and where it goes: the two generated surfaces (Claude and
 * Codex, each rendered from the declarations), the spec a role or a variant reduces to (a
 * role with its defaults to fill, a variant exactly as declared), and the pointer sentence
 * every pointer adapter carries. The leaf the Claude renderer
 * (`render-subagent-adapters.ts`), the Codex renderer (`render-codex-adapter.ts`) and the
 * registry renderer (`render-codex-registry.ts`) read.
 *
 * @packageDocumentation
 */

import type { Capability } from './capabilities.js';
import type { ClaudeFields } from './claude-fields.js';
import { CLAUDE_DEFAULTS } from './adapter-defaults.js';
import {
  AFTER_COMPACTION,
  canonicalAdapterTitle,
  READ_WHOLE,
  SHELL_LINES,
  STANDARD_CLOSINGS,
  subagentLimit,
} from './standard-adapter-body.js';
import { SUBAGENT_PLATFORMS, type SubagentPlatform } from './declaration-scalars.js';
import type { SubagentDeclaration } from './subagent-declaration.js';
import type { CodexFields, SubagentVariant } from './variant-schema.js';

/** Where the canonical templates live, repo-relative; every pointer sentence names a file here. */
export const TEMPLATES_DIR = '.agent/sub-agents/templates';

/** The Codex registry: the host's config, whose `[agents."<name>"]` tail the generator renders. */
export const CODEX_REGISTRY_PATH = '.codex/config.toml';

/** One adapter surface: where a platform keeps its adapters and the extension its files carry. */
export interface SubagentSurface {
  readonly platform: SubagentPlatform;
  readonly dir: string;
  readonly extension: string;
}

/** Where each platform keeps its adapters and the extension its files carry; keyed by platform so the map is complete by construction. */
export const SURFACE_OF: Readonly<
  Record<SubagentPlatform, { readonly dir: string; readonly extension: string }>
> = {
  claude: { dir: '.claude/agents', extension: '.md' },
  codex: { dir: '.codex/agents', extension: '.toml' },
};

/** The two generated surfaces, in the platform list's order (the order the adapters are rendered). */
export const SUBAGENT_SURFACES: readonly SubagentSurface[] = SUBAGENT_PLATFORMS.map((platform) => ({
  platform,
  ...SURFACE_OF[platform],
}));

const EVERY_PLATFORM: readonly SubagentPlatform[] = SUBAGENT_PLATFORMS;

/** What one adapter renders from: a role with its defaults filled, or a variant as declared. */
export interface AdapterSpec {
  readonly name: string;
  readonly template: string;
  readonly title: string;
  readonly description: string;
  /** Every platform the declaration names; absent on a role means every surface. */
  readonly platforms: readonly SubagentPlatform[];
  /** The tier whose model each platform's adapter carries; never beside a platform model. */
  readonly capability: Capability | undefined;
  readonly claude: ClaudeFields | undefined;
  readonly codex: CodexFields | undefined;
  /** A role fills the estate's defaults; a variant renders only what it declares. */
  readonly fillDefaults: boolean;
  /** The Claude body in place of the pointer, a role's only: its template's System prompt block. */
  readonly systemPrompt: string | undefined;
}

function platformsOf(
  declared: readonly SubagentPlatform[] | undefined,
): readonly SubagentPlatform[] {
  return declared ?? EVERY_PLATFORM;
}

function variantSpec(template: string, variant: SubagentVariant): AdapterSpec {
  return {
    name: variant.name,
    template,
    title: variant.title ?? canonicalAdapterTitle(variant.name),
    description: variant.description,
    platforms: platformsOf(variant.platforms),
    capability: variant.capability,
    claude: variant.claude,
    codex: variant.codex,
    fillDefaults: false,
    systemPrompt: undefined,
  };
}

export function specsOf(declaration: SubagentDeclaration): readonly AdapterSpec[] {
  if (declaration.kind === 'fan-out') {
    return declaration.variants.map((variant) => variantSpec(declaration.name, variant));
  }
  return [
    {
      name: declaration.name,
      template: declaration.name,
      title: canonicalAdapterTitle(declaration.name),
      description: declaration.description,
      platforms: platformsOf(declaration.platforms),
      capability: declaration.capability,
      claude: declaration.claude,
      codex: declaration.codex,
      fillDefaults: true,
      systemPrompt: declaration.systemPrompt,
    },
  ];
}

/**
 * Whether the agent a spec renders has a shell, read from its Claude tools: every tool where
 * none are listed (`inherit`, or a variant that declares none), a role's default list, or a
 * list naming Bash, whole or scoped. The Codex adapter follows the same reading, since a Codex
 * declaration lists no tools.
 */
function hasShell(spec: AdapterSpec): boolean {
  const tools = spec.claude?.tools ?? (spec.fillDefaults ? CLAUDE_DEFAULTS.tools : 'inherit');
  return tools === 'inherit' || /\bBash\b/u.test(tools);
}

/**
 * What a pointer adapter closes with: its note or the standard prose, then the shell lines for an
 * agent that has a shell, unless its template holds its own lines on commands (`shellLines: template`).
 */
export function pointerClosing(platform: SubagentPlatform, spec: AdapterSpec): string {
  const closing = spec[platform]?.note ?? STANDARD_CLOSINGS[platform];
  const carriesShellLines = hasShell(spec) && spec.claude?.shellLines !== 'template';
  return carriesShellLines ? `${closing}\n\n${SHELL_LINES}` : closing;
}

/**
 * The description the Codex adapter and its registry block carry: the Codex block's own where
 * declared, else the declaration's. Claude has no such field: the declaration's description
 * is the Claude one.
 */
export function codexDescription(spec: AdapterSpec): string {
  return spec.codex?.description ?? spec.description;
}

/** The pointer sentence with its declared tail, or the plain stop, then how to read the template; then, a paragraph each, what to read again after a compaction and, where it can be a subagent, how long it runs. */
export function pointerParagraphs(
  platform: SubagentPlatform,
  spec: AdapterSpec,
  tail: string | undefined,
): string {
  const pointer = `\`${TEMPLATES_DIR}/${spec.template}.md\`${tail ?? '.'} ${READ_WHOLE[platform]}`;
  const pointed = [pointer, AFTER_COMPACTION, subagentLimit(spec.name)]
    .filter((paragraph) => paragraph !== undefined)
    .join('\n\n');
  return platform === 'codex'
    ? `Read and follow ${pointed}`
    : `Your first action MUST be to read and internalise ${pointed}`;
}
