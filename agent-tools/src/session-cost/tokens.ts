/**
 * Tokens by kind, and what they cost at list price.
 *
 * @packageDocumentation
 */

const PRICED_KINDS = ['input', 'cache write 1h', 'cache write 5m', 'cache read', 'output'] as const;

/** The kinds of token, in the order in which they are printed. */
export const TOKEN_KINDS = [...PRICED_KINDS, 'cache write of unknown kind'] as const;

/** Tokens of one kind that one model used. */
export interface Use {
  readonly model: string;
  readonly kind: (typeof TOKEN_KINDS)[number];
  readonly tokens: number;
}

/** The day on which {@link PRICES} was read from the vendor's page of list prices. */
export const PRICES_READ_ON = '2026-12-24';

type Price = Readonly<Partial<Record<Use['kind'], number>>>;

const price = (...dollars: readonly [number, number, number, number, number]): Price =>
  Object.fromEntries(PRICED_KINDS.map((kind, place) => [kind, dollars[place]]));

/**
 * US dollars for a million tokens, at the standard speed, in the order of the priced kinds. A model
 * that is not here has no price. Haiku 5.5 is not, since its price hangs on the length of a prompt.
 */
const PRICES: ReadonlyMap<string, Price> = new Map([
  ['claude-fable-5-2', price(8, 16, 10, 0.2, 40)],
  ['claude-opus-5-6', price(4, 8, 5, 0.2, 20)],
  ['claude-opus-5-5', price(4, 8, 5, 0.2, 20)],
  ['claude-sonnet-5-6', price(2, 4, 2.5, 0.1, 10)],
  ['claude-sonnet-5-5', price(2, 4, 2.5, 0.1, 10)],
]);

const priceOf = ({ model, kind }: Use): number | undefined => PRICES.get(model)?.[kind];

/** The uses that have no price. */
export const withoutPrice = (uses: readonly Use[]): readonly Use[] =>
  uses.filter((use) => use.tokens > 0 && priceOf(use) === undefined);

/** How many tokens the uses hold. */
export const tokensIn = (uses: readonly Use[]): number =>
  uses.reduce((sum, { tokens }) => sum + tokens, 0);

/** What the uses cost in US dollars, without those that have no price. */
export const dollarsOf = (uses: readonly Use[]): number =>
  uses.reduce((sum, use) => sum + use.tokens * (priceOf(use) ?? 0), 0) / 1_000_000;
