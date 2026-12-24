/**
 * Tokens by kind, and what they cost at list price.
 *
 * @packageDocumentation
 */

/** The kinds of token that are priced apart, in the order in which they are printed. */
export const TOKEN_KINDS = [
  'input',
  'cache write 1h',
  'cache write 5m',
  'cache read',
  'output',
] as const;

/** A number for each kind of token. */
export type Tokens = Readonly<Record<(typeof TOKEN_KINDS)[number], number>>;

/** The tokens that one model used. */
export interface Use {
  readonly model: string;
  readonly tokens: Tokens;
}

/** The day on which {@link PRICES} was read from the vendor's page of list prices. */
export const PRICES_READ_ON = '2026-12-24';

/** US dollars for a million tokens, at the standard speed. A model that is not here has no price. */
const PRICES: ReadonlyMap<string, Tokens> = new Map([
  [
    'claude-opus-5-6',
    { input: 4, 'cache write 1h': 8, 'cache write 5m': 5, 'cache read': 0.2, output: 20 },
  ],
]);

const NO_TOKENS: Tokens = {
  input: 0,
  'cache write 1h': 0,
  'cache write 5m': 0,
  'cache read': 0,
  output: 0,
};

function added(one: Tokens, other: Tokens): Tokens {
  return {
    input: one.input + other.input,
    'cache write 1h': one['cache write 1h'] + other['cache write 1h'],
    'cache write 5m': one['cache write 5m'] + other['cache write 5m'],
    'cache read': one['cache read'] + other['cache read'],
    output: one.output + other.output,
  };
}

/** The uses added up, one for each model, in the order in which the models first come. */
export function byModel(uses: readonly Use[]): readonly Use[] {
  const sums = new Map<string, Tokens>();
  for (const { model, tokens } of uses) {
    sums.set(model, added(sums.get(model) ?? NO_TOKENS, tokens));
  }
  return [...sums].map(([model, tokens]) => ({ model, tokens }));
}

/** The uses of models that have no price. */
export function withoutPrice(uses: readonly Use[]): readonly Use[] {
  return uses.filter(({ model }) => !PRICES.has(model));
}

/** What the uses cost in US dollars, without those of models that have no price. */
export function dollarsOf(uses: readonly Use[]): number {
  let millionths = 0;
  for (const { model, tokens } of uses) {
    const price = PRICES.get(model) ?? NO_TOKENS;
    for (const kind of TOKEN_KINDS) {
      millionths += tokens[kind] * price[kind];
    }
  }
  return millionths / 1_000_000;
}
