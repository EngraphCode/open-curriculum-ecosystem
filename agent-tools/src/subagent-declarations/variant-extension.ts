/**
 * A variant that extends another variant of its template: it takes the capability and the
 * platform fields of its base, and adds tools, hooks and closing prose, so that what the two share is
 * written once. Its name, description and platforms are its own.
 *
 * A base is written out in full: one step of extension, never a chain, so that a reader finds
 * what a variant has in at most two places.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { joinedHooks } from './hook-fields.js';
import type { DeclaredVariant, SubagentVariant } from './variant-schema.js';

type Additions = NonNullable<DeclaredVariant['adds']>;

/** The base a variant names, or why it cannot be one. */
function baseOf(
  name: string,
  variants: readonly DeclaredVariant[],
): Result<SubagentVariant, string> {
  const base = variants.find((variant) => variant.name === name);
  if (base === undefined) {
    return err(`extends: "${name}" is not a variant this template declares`);
  }
  return base.extends === undefined
    ? ok(base)
    : err(
        `extends: "${name}" itself extends another; extend a variant that is written out in full`,
      );
}

/** The platform a variant names and its base does not: its adapter there would carry nothing of the base. */
function platformIssue({ platforms }: DeclaredVariant, base: SubagentVariant): string | undefined {
  const foreign = platforms.find((platform) => !base.platforms.includes(platform));
  return foreign === undefined
    ? undefined
    : `platforms: "${base.name}" has no ${foreign} adapter to extend`;
}

/** Hooks that would be added to no adapter, since only Claude's carries them. */
function hooksIssue({ platforms, adds }: DeclaredVariant): string | undefined {
  return adds?.hooks !== undefined && !platforms.includes('claude')
    ? 'adds.hooks: only a Claude adapter carries hooks'
    : undefined;
}

/** What a base lacks that an addition needs: with nothing to add to, the addition would replace a default. */
function additionIssue(
  { platforms }: DeclaredVariant,
  base: SubagentVariant,
  adds: Additions,
): string | undefined {
  const tools = base.claude?.tools;
  if (
    adds.tools !== undefined &&
    (!platforms.includes('claude') || tools === undefined || tools === 'inherit')
  ) {
    return `adds.tools: "${base.name}" gives no list of Claude tools here to add to`;
  }
  const silent = platforms.find((platform) => base[platform]?.note === undefined);
  return adds.note !== undefined && silent !== undefined
    ? `adds.note: "${base.name}" has no ${silent}.note to add to`
    : undefined;
}

/** A base's text with the addition after it, or whichever of the two there is. */
function joined(base: string | undefined, added: string | undefined, by: string) {
  return base === undefined || added === undefined ? (base ?? added) : `${base}${by}${added}`;
}

/**
 * The variant whole: its own name, description, title and platforms over its base's fields. The base's
 * Codex description goes, since it would stand there in place of the variant's own.
 */
function extended(
  { name, platforms, description, title }: DeclaredVariant,
  { capability, claude, codex }: SubagentVariant,
  { tools, hooks, note }: Additions,
): SubagentVariant {
  return {
    name,
    platforms,
    description,
    title,
    capability,
    claude: platforms.includes('claude')
      ? {
          ...claude,
          tools: joined(claude?.tools, tools, ', '),
          hooks: joinedHooks(claude?.hooks, hooks),
          note: joined(claude?.note, note, '\n\n'),
        }
      : undefined,
    codex: platforms.includes('codex')
      ? { ...codex, description: undefined, note: joined(codex?.note, note, '\n\n') }
      : undefined,
  };
}

/**
 * Every variant whole, in the order declared: one that extends another with its base's fields
 * and what it adds, any other as it stands.
 *
 * @param variants - The variants as the template writes them.
 * @returns The variants, or the first refusal, with the path of what it refuses.
 */
export function withExtensionsResolved(
  variants: readonly DeclaredVariant[],
): Result<readonly SubagentVariant[], string> {
  const whole: SubagentVariant[] = [];
  for (const [index, variant] of variants.entries()) {
    if (variant.extends === undefined) {
      whole.push(variant);
      continue;
    }
    const at = `variants.${String(index)}.`;
    const base = baseOf(variant.extends, variants);
    if (!base.ok) {
      return err(`${at}${base.error}`);
    }
    const adds = variant.adds ?? {};
    const issue =
      platformIssue(variant, base.value) ??
      hooksIssue(variant) ??
      additionIssue(variant, base.value, adds);
    if (issue !== undefined) {
      return err(`${at}${issue}`);
    }
    whole.push(extended(variant, base.value, adds));
  }
  return ok(whole);
}
