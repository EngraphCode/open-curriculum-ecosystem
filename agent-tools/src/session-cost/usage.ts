/**
 * What a transcript says that a call used, read through a schema.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { tokensIn, type Use } from './tokens.js';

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

/** The two kinds of cache write have two prices, so a write that does not tell its kind has none. */
function usesIn(model: string, given: Amounts): readonly Use[] {
  const hour = given.cache_creation?.ephemeral_1h_input_tokens ?? 0;
  const five = given.cache_creation?.ephemeral_5m_input_tokens ?? 0;
  const untold = Math.max(0, given.cache_creation_input_tokens - hour - five);
  return [
    { model, kind: 'input', tokens: given.input_tokens },
    { model, kind: 'cache write 1h', tokens: hour },
    { model, kind: 'cache write 5m', tokens: five },
    { model, kind: 'cache write of unknown kind', tokens: untold },
    { model, kind: 'cache read', tokens: given.cache_read_input_tokens },
    { model, kind: 'output', tokens: given.output_tokens },
  ];
}

/** A call's `usage`, with the parts that it lists. */
export const usage = z.object({
  ...amounts,
  speed: z.string().nullish(),
  inference_geo: z.string().nullish(),
  server_tool_use: z.object({ web_search_requests: count }).nullish(),
  iterations: z
    .array(
      z.object({
        ...amounts,
        type: z.enum(['message', 'advisor_message']),
        model: platformName.nullish(),
      }),
    )
    .nullish(),
});

/** What a call used. */
export interface Used {
  readonly uses: readonly Use[];
  /** The tokens that the call was sent: its input, with what it wrote to the cache and read from it. */
  readonly held: number;
  /** Whether it was fast or bound to the US, which costs more than the standard price. */
  readonly isDearer: boolean;
  readonly searches: number;
}

/** What a call was sent. Each part is sent the whole context, so the last of its own tells it. */
function heldIn(model: string, given: z.output<typeof usage>): number {
  const last = given.iterations?.findLast(({ type }) => type === 'message') ?? given;
  return tokensIn(usesIn(model, last).filter(({ kind }) => kind !== 'output'));
}

/**
 * What a call used, where it says so: its parts where it lists any, an advisor's under the advisor's own model, and
 * otherwise its top figure.
 */
export function usedBy(
  model: string,
  given: z.output<typeof usage> | null | undefined,
): Used | undefined {
  if (!given) {
    return undefined;
  }
  const parts = given.iterations ?? [];
  return {
    held: heldIn(model, given),
    uses:
      parts.length === 0
        ? usesIn(model, given)
        : parts.flatMap((part) =>
            usesIn(part.type === 'message' ? model : (part.model ?? 'not-known'), part),
          ),
    isDearer: (given.speed ?? 'standard') !== 'standard' || given.inference_geo === 'us',
    searches: given.server_tool_use?.web_search_requests ?? 0,
  };
}
