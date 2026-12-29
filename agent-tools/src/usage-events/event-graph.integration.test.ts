/** Proves that a field named as not known is a statement of the event's graph. */

import { unwrap } from '@oaknational/result';
import { expect, it } from 'vitest';

import { toGraph } from './event-graph.js';
import { AGENT_EVENT } from './test-helpers/sample-event.js';

const USAGE = 'https://terms.example.org/usage-events#';

it('keeps in the graph what the event names as not known', async () => {
  const event = {
    ...AGENT_EVENT,
    stretches: [...AGENT_EVENT.stretches],
    tokens: [...AGENT_EVENT.tokens],
    harness_versions: ['2.1.0'],
    not_known: ['web_fetches' as const],
  };

  const graph = unwrap(
    await toGraph(event, 'a.json', {
      not_known: { '@id': `${USAGE}fieldNotKnown`, '@type': '@vocab' },
      web_fetches: `${USAGE}webFetches`,
    }),
  );

  expect(graph.map(({ predicate, object }) => [predicate.value, object.value])).toContainEqual([
    `${USAGE}fieldNotKnown`,
    `${USAGE}webFetches`,
  ]);
});
