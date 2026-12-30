/**
 * What a template writes for one variant of a fan-out: every field of its own, or the name of
 * the variant it extends and what it adds.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { capability } from './capabilities.js';
import { toolNames, variantClaudeFields, ZERO_TOOLS } from './claude-fields.js';
import { line, platform, prose } from './declaration-scalars.js';
import { hookFields } from './hook-fields.js';

/**
 * Codex adapter fields; absent means the estate's default. A description here replaces the
 * declaration's on the Codex adapter and its registry block, for a role whose description
 * states what only another platform enforces.
 */
export const codexFields = z
  .object({
    description: line.optional(),
    model: line.optional(),
    effort: line.optional(),
    ...prose,
  })
  .strict();

/** The adapter-name shape a variant declares, shared with the derivation that mints one. */
export const ADAPTER_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

/** What a variant that extends another adds to it, on each platform that it names. */
const additions = z
  .object({
    /** Claude tools, comma-joined, listed after those of the base. */
    tools: line
      .refine(
        (tools) => !toolNames(tools).some((name) => name === ZERO_TOOLS || name === 'inherit'),
        `names tools to add; ${ZERO_TOOLS} and inherit are words for a whole list`,
      )
      .optional(),
    /** Claude hooks, beside those of the base. */
    hooks: hookFields.optional(),
    /** Closing prose, a paragraph after the note of the base. */
    note: prose.note,
  })
  .strict();

/** The fields that a variant takes from its base, and so never writes beside `extends`. */
const FROM_THE_BASE = ['capability', 'claude', 'codex'] as const;

export const variantSchema = z
  .object({
    name: line.regex(ADAPTER_NAME, 'a lowercase hyphenated adapter name'),
    platforms: z.array(platform).min(1),
    description: line,
    /** The adapter heading where it is not the name in title case. */
    title: line.optional(),
    /** The capability tier that sets the model on every platform, in place of a platform model. */
    capability: capability.optional(),
    claude: variantClaudeFields.optional(),
    codex: codexFields.optional(),
    /** Another variant of the template, whose fields this one takes (`variant-extension.ts`). */
    extends: line.optional(),
    adds: additions.optional(),
  })
  .strict()
  .superRefine((variant, context) => {
    if (variant.extends === undefined) {
      if (variant.adds !== undefined) {
        context.addIssue({
          code: 'custom',
          path: ['adds'],
          message: 'adds to nothing without extends',
        });
      }
      return;
    }
    for (const key of FROM_THE_BASE.filter((field) => variant[field] !== undefined)) {
      context.addIssue({
        code: 'custom',
        path: [key],
        message: 'comes from the variant it extends; say under adds what is added',
      });
    }
  });

export type CodexFields = z.infer<typeof codexFields>;
/** A variant as its template writes it: whole, or extending another. */
export type DeclaredVariant = z.infer<typeof variantSchema>;
/** A variant whole, as every reader of a declaration sees it. */
export type SubagentVariant = Omit<DeclaredVariant, 'extends' | 'adds'>;
