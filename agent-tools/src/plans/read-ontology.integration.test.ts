/** Proves, from source and over a tree in memory, which files are read as rules, and which are refused. */

import { describe, expect, it } from 'vitest';

import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { treeOf, withNoDrive } from './test-helpers/tree.js';

const FOLDER = `/repo/${ONTOLOGY_FOLDER}`;
const files = {
  [`${FOLDER}/context.jsonld`]: '{}',
  [`${FOLDER}/planning.ttl`]: '',
  [`${FOLDER}/borrowed-terms.ttl`]: '',
  [`${FOLDER}/states-meant.ttl`]: '',
  [`${FOLDER}/queries/answers/map.rq`]: 'map',
  [`${FOLDER}/version.ttl`]: '',
  [`${FOLDER}/rules/order.ttl`]: 'order',
  [`${FOLDER}/themes.ttl`]: '',
  [`${FOLDER}/shapes/shared.ttl`]: 'shared',
  [`${FOLDER}/shapes/parts/proofs.ttl`]: 'proofs',
  [`${FOLDER}/queries/rules/no-cycle.rq`]: 'no cycle',
};

describe('the folders of rules', () => {
  it('are read at any depth, but for what macOS leaves in them', async () => {
    const tree = treeOf({
      ...files,
      [`${FOLDER}/shapes/.DS_Store`]: '',
      [`${FOLDER}/shapes/parts/.DS_Store`]: '',
      [`${FOLDER}/rules/.DS_Store`]: '',
      [`${FOLDER}/queries/rules/.DS_Store`]: '',
    });

    expect(await readOntologyFiles('/repo', tree)).toMatchObject({
      ok: true,
      value: {
        shapes: [
          { path: 'parts/proofs.ttl', text: 'proofs' },
          { path: 'shared.ttl', text: 'shared' },
        ],
        ruleQueries: [{ path: 'no-cycle.rq', text: 'no cycle' }],
        terms: [
          { path: 'planning.ttl' },
          { path: 'borrowed-terms.ttl' },
          { path: 'states-meant.ttl' },
          { path: 'version.ttl' },
          { path: 'rules/order.ttl', text: 'order' },
        ],
        themes: [{ path: `${ONTOLOGY_FOLDER}/themes.ttl` }],
      },
    });
  });

  it.each([
    ['shapes', 'late.TTL', '.ttl'],
    ['shapes', 'parts/late.rq', '.ttl'],
    ['shapes', 'README.md', '.ttl'],
    ['rules', 'order.TTL', '.ttl'],
    ['rules', 'parts/README.md', '.ttl'],
    ['queries/rules', 'late.ttl', '.rq'],
    ['queries/rules', 'parts/late.sparql', '.rq'],
    ['queries/relations', 'late.sparql', '.rq'],
  ])('called %s refuse %s, and say that a rule there ends in %s', async (folder, stray, ending) => {
    const result = await readOntologyFiles(
      '/repo',
      treeOf({ ...files, [`${FOLDER}/${folder}/${stray}`]: '' }),
    );

    expect(result).toMatchObject({ ok: false, error: { name: 'stray-file' } });
    expect(!result.ok && withNoDrive(result.error.message)).toContain(
      `${FOLDER}/${folder}/${stray} is no rule: each file of rules in ${FOLDER}/${folder} ends in ${ending}.`,
    );
  });
});
