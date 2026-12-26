/** Proves, over a tree in memory, that the files and folders that the planning command opens are all written down. */

import { map, mapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { answerQueries } from '../../plans/test-helpers/answer-queries.js';
import {
  CASES,
  caseFiles,
  ONTOLOGY,
  ontologyTree,
  PAGE,
} from '../../plans/test-helpers/ontology-tree.js';
import { treeOf } from '../../plans/test-helpers/tree.js';
import { findOpened } from './planning-run-reads.js';

const [query = ''] = Object.keys(answerQueries);
const files = { ...ontologyTree, ...caseFiles };

describe('findOpened', () => {
  it.each([
    ['a file of cases', `${CASES}/rules/proofs.json`],
    ['the cases of the print', `${CASES}/prints.json`],
    ['the folder of the base set', `${CASES}/plans/alpha`],
    ['a file of rules', `${ONTOLOGY}/shapes/parts/proofs.ttl`],
    ['a query of the answers', `${ONTOLOGY}/queries/answers/${query}`],
    ['the page of themes', PAGE],
  ])('names %s, from the root of the repository', async (_, place) => {
    const opened = await findOpened('/repo', treeOf(files));

    expect(map(opened, (places) => places.includes(place))).toEqual({ ok: true, value: true });
  });

  it.each([
    [PAGE, 'impact-areas.md'],
    [`${ONTOLOGY}/context.jsonld`, 'context.jsonld'],
  ])('is refused where %s is not there, and says so', async (gone, name) => {
    const rest = Object.fromEntries(
      Object.entries(files).filter(([file]) => file !== `/repo/${gone}`),
    );
    const opened = await findOpened('/repo', treeOf(rest));

    expect(mapErr(opened, (why) => why.includes(name))).toEqual({
      ok: false,
      error: true,
    });
  });
});
