/** Proves, from source and over a tree in memory, what is in the graph that the rules are run over. */

import { namedNode, quad } from '@oaknational/graph-core/data-factory';
import type { Quad } from '@oaknational/graph-core/term';
import { unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { buildGraph, readOntology, type RunSet } from './build-graph.js';
import type { PlaceFinder } from './find-places.js';
import { NO_LISTS } from './list-facts.js';
import { ONTOLOGY_FOLDER, readOntologyFiles } from './read-ontology.js';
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

const SAMPLES: RunSet = {
  repositories: ['alpha', 'empty'],
  plans: plansOf(),
  records: [],
  main: [],
  lists: NO_LISTS,
};

/** The statements of the graph of some plans. */
async function graphOf(
  runSet: RunSet,
  places: PlaceFinder = NO_PLACES,
  moreThemes?: readonly string[],
): Promise<readonly string[]> {
  const ontology = unwrap(
    readOntology(unwrap(await readOntologyFiles('/repo', files, moreThemes))),
  );
  const { quads } = unwrap(await buildGraph(runSet, ontology, places));
  return quads.map(({ subject, predicate, object }: Quad) =>
    [subject, predicate, object].map(({ value }) => value).join(' '),
  );
}

describe('the entries of a plan', () => {
  it('are in the graph beside what the plan says, by the file that they stand in', async () => {
    const entry = namedNode(`${PLAN_BASE}01900000-0000-7000-8000-0000000000e1`);
    const setAside = [quad(entry, namedNode(RDF_TYPE), namedNode(`${PLAN}Entry`))];
    const plans = plansOf().map((plan) =>
      plan.path === 'work/work-plan.md' ? { ...plan, setAside } : plan,
    );
    const ontology = unwrap(readOntology(ontologyFiles));
    const { stated, origins } = unwrap(
      await buildGraph({ ...SAMPLES, plans }, ontology, NO_PLACES),
    );

    expect(stated).toStrictEqual(expect.arrayContaining(setAside));
    expect(origins.get(entry.value)).toStrictEqual({
      repository: 'alpha',
      path: 'work/work-plan.md',
    });
  });
});

describe('the ontology', () => {
  it('is refused where its context has two words for one address', () => {
    const { context } = ontologyFiles;
    const text = context.text.replace('"@context":{', `"@context":{"name":"${PLAN}title",`);

    expect(unwrapErr(readOntology({ ...ontologyFiles, context: { ...context, text } })).name).toBe(
      'word-twice',
    );
  });
});

const themeListOf = (repository: string): string =>
  `https://example.org/oce/themes/${repository} ${PLAN}themesOf ${repository}`;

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
      lists: NO_LISTS,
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
      `${PLANNING} ${PLAN}readsPlansIn alpha/`,
      `${PLANNING} ${PLAN}readsFilesOf alpha`,
    ]);
  });

  it('names the folder in which the plans of a repository lie, and not that of a plan elsewhere', async () => {
    const [one, two] = SAMPLES.plans;
    const graph = await graphOf({
      ...SAMPLES,
      plans: [
        { ...one, path: '.Plans/new/work/one.md', pathInGraph: 'work/one.md' },
        { ...two, path: 'docs/two.md', pathInGraph: '../../docs/two.md' },
      ],
    });

    expect(
      graph.filter((statement) => statement.startsWith(`${PLANNING} ${PLAN}readsPlansIn`)),
    ).toStrictEqual([`${PLANNING} ${PLAN}readsPlansIn alpha/.plans/new/`]);
  });

  it('is refused where the ontology has no term for what the program found out', async () => {
    const terms = ontologyFiles.terms.map(({ path, text }) => ({
      path,
      text: text.replace(/^plan:readsFilesOf .*$/mu, ''),
    }));
    const places = { ...NO_PLACES, repositories: ['alpha'] };
    const ontology = unwrap(readOntology({ ...ontologyFiles, terms }));

    const built = await buildGraph(SAMPLES, ontology, places);
    const errors = built.ok ? [] : built.error.map(({ name, message }) => `${name}: ${message}`);

    expect(errors).toStrictEqual([expect.stringMatching(/^no-term: .*`readsFilesOf`/u)]);
  });
});
