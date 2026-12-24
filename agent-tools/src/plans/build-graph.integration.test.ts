/** Proves, from source and over a tree in memory, what is in the graph that the rules are run over. */

import type { Quad } from '@oaknational/graph-core/term';
import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { buildGraph, readOntology } from './build-graph.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import { ontologyFiles, plansOf } from './test-helpers/samples.js';
import { treeOf } from './test-helpers/tree.js';
import { PLAN, PLAN_BASE, RDF_TYPE, REPOSITORY_BASE } from './vocabulary.js';

const themesOf = (repository: string): string => `
@prefix plan: <${PLAN}> .
<https://example.org/oce/themes/${repository}> plan:themesOf <${REPOSITORY_BASE}${repository}> .
<https://example.org/oce/theme/water> <http://www.w3.org/2004/02/skos/core#inScheme>
  <https://example.org/oce/themes/${repository}> .`;

/** The ontology's files, with a list of themes for `alpha`, and another elsewhere for `beta`. */
const files = treeOf({
  ...Object.fromEntries(
    [ontologyFiles.context, ...ontologyFiles.terms].map(({ path, text }) => [
      `/repo/${ONTOLOGY_FOLDER}/${path}`,
      text,
    ]),
  ),
  [`/repo/${ONTOLOGY_FOLDER}/themes.ttl`]: themesOf('alpha'),
  '/repo/elsewhere/other-themes.ttl': themesOf('beta'),
});

/** The statements of the graph of the sample plans, without the names of nameless parts. */
async function graphWith(themesPath?: string): Promise<readonly string[]> {
  const ontology = unwrap(
    readOntology(unwrap(await readOntologyFiles('/repo', files, [], themesPath))),
  );
  const planSet = { repositories: ['alpha', 'empty'], plans: plansOf() };
  const { quads } = unwrap(await buildGraph(planSet, ontology));
  return quads.map(({ subject, predicate, object }: Quad) =>
    [subject, predicate, object].map(({ value }) => value).join(' '),
  );
}

const themeListOf = (repository: string): string =>
  `https://example.org/oce/themes/${repository} ${PLAN}themesOf ${REPOSITORY_BASE}${repository}`;

describe('the graph', () => {
  it('holds the plans, the terms and the themes of the ontology', async () => {
    const graph = await graphWith();

    expect(graph).toContain(
      `https://example.org/oce/planning/22222222-2222-4222-8222-222222222222 ${RDF_TYPE} ${PLAN}WorkPlan`,
    );
    expect(graph).toContain(`${PLAN}WorkPlan ${RDF_TYPE} http://www.w3.org/2002/07/owl#Class`);
    expect(graph).toContain(themeListOf('alpha'));
    expect(graph).toContain(
      'https://example.org/oce/theme/water http://www.w3.org/2004/02/skos/core#inScheme https://example.org/oce/themes/alpha',
    );
  });

  it.each(['elsewhere/other-themes.ttl', '/repo/elsewhere/other-themes.ttl'])(
    'holds the themes of %s in the place of those of the ontology',
    async (themesPath) => {
      const graph = await graphWith(themesPath);

      expect(graph).toContain(themeListOf('beta'));
      expect(graph).not.toContain(themeListOf('alpha'));
    },
  );

  it('says of each plan in which of two repositories it is held', async () => {
    const [deliveryPlan, workPlan] = plansOf();
    const plans = [
      { repository: 'alpha', path: 'a.md', text: deliveryPlan?.text ?? '' },
      { repository: 'beta', path: 'b.md', text: workPlan?.text ?? '' },
    ];
    const ontology = unwrap(readOntology(ontologyFiles));
    const { quads } = unwrap(
      await buildGraph({ repositories: ['alpha', 'beta'], plans }, ontology),
    );

    expect(
      quads
        .filter(({ predicate }) => predicate.value === `${PLAN}heldIn`)
        .map(({ subject, object }) => [subject.value, object.value]),
    ).toStrictEqual([
      [`${PLAN_BASE}11111111-1111-4111-8111-111111111111`, `${REPOSITORY_BASE}alpha`],
      [`${PLAN_BASE}22222222-2222-4222-8222-222222222222`, `${REPOSITORY_BASE}beta`],
    ]);
  });

  it('gives each of two plans at one path in two repositories a file, with its path', async () => {
    const path = 'work-plans/one.md';
    const [deliveryPlan, workPlanWithCriterion] = plansOf();
    const plans = [
      { repository: 'alpha', path, text: deliveryPlan?.text ?? '' },
      { repository: 'beta', path, text: workPlanWithCriterion?.text ?? '' },
    ];
    const ontology = unwrap(readOntology(ontologyFiles));
    const { quads } = unwrap(
      await buildGraph({ repositories: ['alpha', 'beta'], plans }, ontology),
    );

    const inAlpha = `${PLAN_BASE}11111111-1111-4111-8111-111111111111`;
    const inBeta = `${PLAN_BASE}22222222-2222-4222-8222-222222222222`;
    expect(
      quads
        .filter(({ predicate }) => [`${PLAN}holds`, `${PLAN}filePath`].includes(predicate.value))
        .map(({ subject, predicate, object }) => [subject.value, predicate.value, object.value]),
    ).toStrictEqual([
      [`${inAlpha}/file`, `${PLAN}holds`, inAlpha],
      [`${inAlpha}/file`, `${PLAN}filePath`, path],
      [`${inBeta}/file`, `${PLAN}holds`, inBeta],
      [`${inBeta}/file`, `${PLAN}filePath`, path],
    ]);
  });

  it('holds each repository that was read once, one with no plan among them', async () => {
    const repositories = (await graphWith()).filter((statement) =>
      statement.endsWith(` ${RDF_TYPE} ${PLAN}Repository`),
    );

    expect(repositories).toStrictEqual([
      `${REPOSITORY_BASE}alpha ${RDF_TYPE} ${PLAN}Repository`,
      `${REPOSITORY_BASE}empty ${RDF_TYPE} ${PLAN}Repository`,
    ]);
  });
});
