/** Proves that whatever the loader accepts for an address in a plan, the query engine can hold. */

import { loadFrontMatter } from '@oaknational/graph-ingest/front-matter';
import { openGraph } from '@oaknational/graph-validate';
import { describe, expect, it } from 'vitest';

const TERM = 'https://example.test/plans#';
const CONTEXT = {
  '@version': 1.1,
  id: '@id',
  type: '@type',
  serves: { '@id': `${TERM}serves`, '@type': '@id' },
  state: { '@id': `${TERM}state`, '@type': '@vocab' },
  // What the loader adds to each plan by itself.
  page: '@nest',
  lines: `${TERM}lines`,
  characters: `${TERM}characters`,
  page_heading: `${TERM}pageHeading`,
  page_summary: `${TERM}pageHasSummary`,
  held_in: { '@id': `${TERM}heldIn`, '@type': '@id' },
  empty: `${TERM}empty`,
  digest: `${TERM}digest`,
};
const OPTIONS = {
  context: JSON.stringify({ '@context': CONTEXT }),
  base: 'https://example.test/plans/',
  headings: [],
};

/** "refused" by the loader, or what the engine makes of the graph that the loader gives. */
async function outcomeOf(field: string, value: string): Promise<string> {
  const text = `---\nid: 11111111-1111-4111-8111-111111111111\n${field}: ${JSON.stringify(value)}\n---\n`;
  const loaded = await loadFrontMatter([{ repository: 'alpha', path: 'plan.md', text }], OPTIONS);
  if (!loaded.ok) {
    return 'refused';
  }
  const graph = openGraph(loaded.value.quads);
  return graph.ok ? 'held' : graph.error.message;
}

describe('an address that a plan holds', () => {
  it.each([
    ['serves', 'a/b.md', 'held'],
    ['serves', 'https://a.test/b?c=(d)&e#f', 'held'],
    ['serves', 'https://a:1/b', 'held'],
    ['serves', 'pkg:npm/%41b@7', 'held'],
    ['serves', 'urn:é-種', 'held'],
    ['serves', '\u{1f331}', 'held'],
    ['serves', 'https://a:b', 'refused'],
    ['serves', 'https://a.test/%4', 'refused'],
    ['serves', 'https://a.test/[b]', 'refused'],
    ['serves', 'urn:a#b#c', 'refused'],
    ['serves', 'urn:a b', 'refused'],
    ['serves', 'urn:a\u202e', 'held'],
    ['serves', 'urn:a\ue000', 'refused'],
    ['serves', 'urn:a\uffff', 'refused'],
    ['state', 'urn:a', 'held'],
    ['state', 'urn:a%4', 'refused'],
    ['type', 'urn:a', 'held'],
    ['type', 'urn:a[b', 'refused'],
  ])('in %s, as %j, is %s', async (field, value, outcome) => {
    expect(await outcomeOf(field, value)).toBe(outcome);
  });
});
