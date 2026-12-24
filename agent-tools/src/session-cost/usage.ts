/**
 * What a transcript says that a call used, read through a schema.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { byModel, type Tokens, type Use } from './tokens.js';

/**
 * A name that the platform gives, such as a model's. It holds no space and no slash, so that no
 * free text and no folder is ever printed as one.
 */
export const platformName = z.string().regex(/^[\w.:@<>[\]-]{1,80}$/u);

/** A time, in the one form in which the text order of times is their order. */
export const time = z.iso
  .datetime({ offset: true })
  .transform((text) => new Date(text).toISOString());

const count = z
  .int()
  .nonnegative()
  .nullish()
  .transform((given) => given ?? 0);

const amounts = {
  input_tokens: count,
  output_tokens: count,
  cache_read_input_tokens: count,
  cache_creation_input_tokens: count,
  cache_creation: z
    .object({ ephemeral_1h_input_tokens: count, ephemeral_5m_input_tokens: count })
    .nullish(),
};

type Amounts = z.output<z.ZodObject<typeof amounts>>;

const tokensOf = (given: Amounts): Tokens => ({
  input: given.input_tokens,
  'cache write 1h': given.cache_creation?.ephemeral_1h_input_tokens ?? 0,
  'cache write 5m': given.cache_creation?.ephemeral_5m_input_tokens ?? 0,
  'cache read': given.cache_read_input_tokens,
  output: given.output_tokens,
});

/** The two kinds of cache write have two prices, so a write that does not say its kind is refused. */
function saysItsCacheWrites(given: Amounts): boolean {
  const tokens = tokensOf(given);
  return (
    given.cache_creation_input_tokens === 0 ||
    tokens['cache write 1h'] + tokens['cache write 5m'] > 0
  );
}

/** A call's `usage`, with the parts that it lists. */
export const usage = z
  .object({
    ...amounts,
    iterations: z
      .array(
        z
          .object({
            ...amounts,
            type: z.enum(['message', 'advisor_message']),
            model: platformName.nullish(),
          })
          .refine(saysItsCacheWrites),
      )
      .nullish(),
  })
  .refine(saysItsCacheWrites);

/**
 * What a call used: its parts where it lists any, an advisor's under the advisor's own model, and
 * otherwise its top figure.
 */
export function usesOf(model: string, given: z.output<typeof usage>): readonly Use[] {
  const parts = given.iterations ?? [];
  if (parts.length === 0) {
    return [{ model, tokens: tokensOf(given) }];
  }
  return byModel(
    parts.map((part) => ({
      model: part.type === 'message' ? model : (part.model ?? 'not-known'),
      tokens: tokensOf(part),
    })),
  );
}
