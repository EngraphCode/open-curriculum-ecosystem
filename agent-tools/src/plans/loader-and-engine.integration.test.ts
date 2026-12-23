/** Proves that whatever the loader accepts in a plan, the query engine can hold. */

import { loadFrontMatter } from '@oaknational/graph-ingest/front-matter';
import { openGraph } from '@oaknational/graph-validate';
import { describe, expect, it } from 'vitest';

const SEED = 20_261_223;
const PLANS = 400;
const TERM = 'https://example.test/plans#';
const CONTEXT = {
  '@version': 1.1,
  id: '@id',
  type: '@type',
  title: `${TERM}title`,
  serves: { '@id': `${TERM}serves`, '@type': '@id' },
  state: { '@id': `${TERM}state`, '@type': '@vocab' },
  // What the loader adds to each plan by itself.
  page: '@nest',
  lines: `${TERM}lines`,
  characters: `${TERM}characters`,
  held_in: { '@id': `${TERM}heldIn`, '@type': '@id' },
  empty: `${TERM}empty`,
  digest: `${TERM}digest`,
};
const OPTIONS = {
  context: JSON.stringify({ '@context': CONTEXT }),
  base: 'https://example.test/plans/',
  headings: [],
};

/** What an address may begin with, and what its author may type after that. */
const STARTS = ['', 'urn:', 'https://', 'https://a:', 'pkg:npm/', 'https://a.test/b?', '/', '#'];
const PIECES = [
  ['a', 'Z', '7', '-', '.', '/', ':', '@', '?', '#', '%', '%41', '%4', '[', ']', '(', '&', '+'],
  ['é', '種', 'ſ', '\u{1f331}', '\u200d', '\u202e', '\u00a0', '\ue000', '\uffff', '\ufdd0'],
].flat();
const FIELDS = ['title', 'serves', 'state', 'type'];

/** The same numbers in every run: each is below `limit`. */
function numbersFrom(seed: number): (limit: number) => number {
  let last = seed;
  return (limit) => {
    last = (last * 48_271) % 2_147_483_647;
    return last % limit;
  };
}

function pick(from: readonly string[], next: (limit: number) => number): string {
  return from[next(from.length)] ?? '';
}

/** "refused", or what the engine makes of the graph that the loader gives. */
async function outcomeOf(field: string, value: string): Promise<string> {
  const text = `---\nid: 11111111-1111-4111-8111-111111111111\n${field}: ${JSON.stringify(value)}\n---\n`;
  const loaded = await loadFrontMatter([{ repository: 'alpha', path: 'plan.md', text }], OPTIONS);
  if (!loaded.ok) {
    return 'refused';
  }
  const graph = openGraph(loaded.value.quads);
  return graph.ok ? 'held' : `${field} ${JSON.stringify(value)}: ${graph.error.message}`;
}

describe('a plan that the loader accepts', () => {
  it('is one that the query engine can hold, whatever is typed for an address', async () => {
    const next = numbersFrom(SEED);
    const outcomes = new Set<string>();

    for (let plan = 0; plan < PLANS; plan += 1) {
      const pieces = Array.from({ length: 1 + next(4) }, () => pick(PIECES, next));
      const value = `${pick(STARTS, next)}${pieces.join('')}`;
      outcomes.add(await outcomeOf(pick(FIELDS, next), value));
    }

    expect(outcomes).toStrictEqual(new Set(['held', 'refused']));
  }, 30_000);
});
