/** Proves which addresses a rule names, from the statements of shapes. */

import { parseTurtle } from '@oaknational/graph-ingest/turtle';
import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { namedInShapes } from './named-terms.js';

const TERM = 'https://example.test/plans#';

describe('the addresses that a shape names', () => {
  it('are those of the nodes that it holds too, and not those of another shape', () => {
    const shapes = unwrap(
      parseTurtle(
        `@prefix t: <${TERM}> .\nt:one t:path ( t:serves [ t:inverse t:holds ] ) ; t:part t:two .\nt:two t:path t:state .`,
      ),
    );
    const named = namedInShapes([...shapes.dataset]);

    expect([...named.keys()]).toStrictEqual([`${TERM}one`, `${TERM}two`]);
    expect(named.get(`${TERM}one`)).toContain(`${TERM}holds`);
    expect(named.get(`${TERM}one`)).not.toContain(`${TERM}state`);
    expect(named.get(`${TERM}two`)).toContain(`${TERM}state`);
  });
});
