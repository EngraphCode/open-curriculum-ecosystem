/** Proves, from source and over a tree in memory, what is in the graph that the rules are run over. */

import type { Quad } from '@oaknational/graph-core/term';
import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { buildGraph, readOntology, type PlanningGraph } from './build-graph.js';
import type { PlaceFinder } from './find-places.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
import type { PlanSet } from './read-roots.js';
import {
  CRITERION,
  DELIVERY_PLAN,
  NO_PLACES,
  ontologyFiles,
  plansOf,
  WORK_PLAN,
} from './test-helpers/samples.js';
import { treeOf } from './test-helpers/tree.js';
import { PLAN, PLAN_BASE, PLANNING, RDF_TYPE, RULE_BASE } from './vocabulary.js';

const themesOf = (repository: string): string => `
@prefix plan: <${PLAN}> .
<https://example.org/oce/themes/${repository}> plan:themesOf "${repository}" .`;

/** The ontology's files, with a list of themes for `alpha`, and another elsewhere for `beta`. */
const files = treeOf({
  ...Object.fromEntries(
    [
      ontologyFiles.context,
      ...ontologyFiles.terms,
      { path: 'themes.ttl', text: themesOf('alpha') },
      { path: 'queries/answers/map.rq', text: '' },
      ...ontologyFiles.shapes.map(({ path, text }) => ({ path: `shapes/${path}`, text })),
      ...ontologyFiles.ruleQueries.map(({ path, text }) => ({
        path: `queries/rules/${path}`,
        text,
      })),
    ].map(({ path, text }) => [`/repo/${ONTOLOGY_FOLDER}/${path}`, text]),
  ),
  '/repo/elsewhere/other-themes.ttl': themesOf('beta'),
});

const SAMPLES: PlanSet = {
  repositories: ['alpha', 'empty'],
  plans: plansOf(),
  records: [],
  main: [],
};

/** The statements of the graph of some plans. */
async function graphOf(
  planSet: PlanSet,
  places: PlaceFinder = NO_PLACES,
  moreThemes?: readonly string[],
): Promise<readonly string[]> {
  const ontology = unwrap(
    readOntology(unwrap(await readOntologyFiles('/repo', files, moreThemes))),
  );
  const { quads } = unwrap(await buildGraph(planSet, ontology, places));
  return quads.map(({ subject, predicate, object }: Quad) =>
    [subject, predicate, object].map(({ value }) => value).join(' '),
  );
}

const themeListOf = (repository: string): string =>
  `https://example.org/oce/themes/${repository} ${PLAN}themesOf ${repository}`;

const saysWhoseFiles = ({ quads }: PlanningGraph): boolean =>
  quads.some(({ predicate }) => predicate.value === `${PLAN}readsFilesOf`);

describe('the graph', () => {
  it('holds the plans, the terms, the themes and the rules of the ontology', async () => {
    const graph = await graphOf(SAMPLES);

    expect(graph).toContain(`${PLAN_BASE}${WORK_PLAN} ${RDF_TYPE} ${PLAN}WorkPlan`);
    expect(graph).toContain(`${PLAN}WorkPlan ${RDF_TYPE} http://www.w3.org/2002/07/owl#Class`);
    expect(graph).toContain(themeListOf('alpha'));
    expect(graph).toContain(`${RULE_BASE}proof-kind ${RDF_TYPE} ${PLAN}Rule`);
    expect(graph).toContain(`${RULE_BASE}agreed-later ${RDF_TYPE} ${PLAN}Rule`);
  });

  it('holds the themes of another repository beside those of its own', async () => {
    const graph = await graphOf(SAMPLES, NO_PLACES, ['elsewhere/other-themes.ttl']);

    expect(graph).toContain(themeListOf('beta'));
    expect(graph).toContain(themeListOf('alpha'));
  });

  it('says of a part what it is, from what it stands under', async () => {
    expect(await graphOf(SAMPLES)).toContain(
      `${PLAN_BASE}${CRITERION} ${RDF_TYPE} ${PLAN}Criterion`,
    );
  });

  it('says where each plan was read from, also of two at one path in two repositories', async () => {
    const path = 'work-plans/one.md';
    const [deliveryPlan, workPlan] = plansOf();
    const graph = await graphOf({
      repositories: ['alpha', 'beta'],
      plans: [
        { repository: 'alpha', path, text: deliveryPlan?.text ?? '' },
        { repository: 'beta', path, text: workPlan?.text ?? '' },
      ],
      records: [],
      main: [],
    });

    expect(graph).toContain(`${PLAN_BASE}${DELIVERY_PLAN} ${PLAN}readFrom alpha`);
    expect(graph).toContain(`${PLAN_BASE}${WORK_PLAN} ${PLAN}readFrom beta`);
    expect(graph).toContain(`${PLAN_BASE}${DELIVERY_PLAN} ${PLAN}filePath ${path}`);
    expect(graph).toContain(`${PLAN_BASE}${WORK_PLAN} ${PLAN}filePath ${path}`);
  });

  it('names each repository that was read, and each whose files are looked in', async () => {
    const graph = await graphOf(SAMPLES, { ...NO_PLACES, repositories: ['alpha'] });

    expect(
      graph.filter((statement) => statement.startsWith(`${PLANNING} ${PLAN}reads`)),
    ).toStrictEqual([
      `${PLANNING} ${PLAN}readsRepository alpha`,
      `${PLANNING} ${PLAN}readsRepository empty`,
      `${PLANNING} ${PLAN}readsFilesOf alpha`,
    ]);
  });

  it('leaves out what the ontology has no term for, and names the terms that are waited for', async () => {
    const { terms } = ontologyFiles;
    const without = terms.map(({ path, text }) => ({
      path,
      text: text.replace(/^plan:readsFilesOf .*$/mu, ''),
    }));
    const places = { ...NO_PLACES, repositories: ['alpha'] };
    const build = async (files: typeof terms): Promise<PlanningGraph> =>
      unwrap(
        await buildGraph(SAMPLES, unwrap(readOntology({ ...ontologyFiles, terms: files })), places),
      );
    const [whole, part] = [await build(terms), await build(without)];

    expect(saysWhoseFiles(whole)).toBe(true);
    expect(whole.withoutTerm).not.toContain('readsFilesOf');
    expect(saysWhoseFiles(part)).toBe(false);
    expect(part.withoutTerm).toContain('readsFilesOf');
  });
});
