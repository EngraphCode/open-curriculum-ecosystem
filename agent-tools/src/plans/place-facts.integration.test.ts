/** Proves, over plans in memory, in which form a path is compared, and what is told of a wrong one. */

import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { buildGraph, readOntology, type PlanningGraph } from './build-graph.js';
import { placesIn } from './find-places.js';
import { inOrder } from './in-order.js';
import { NO_LISTS } from './list-facts.js';
import { planWordsOf } from './plan-words.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyFiles, WORK_PLAN } from './test-helpers/samples.js';
import { treeOf } from './test-helpers/tree.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

/** The fields that name places, as the start of a context. */
const PLACE_FIELDS = JSON.stringify(
  Object.fromEntries(['path', 'runs', 'script', 'writes'].map((name) => [name, PLAN + name])),
).slice(1, -1);

const ontology = unwrap(
  readOntology({
    ...ontologyFiles,
    context: {
      path: 'context.jsonld',
      text: ontologyFiles.context.text.replace('"@context":{', `"@context":{${PLACE_FIELDS},`),
    },
  }),
);

const places = placesIn(
  new Map([['alpha', { top: '/work/alpha', files: [] }]]),
  treeOf({
    '/work/alpha/lab/tools/one.ts': '',
    '/work/alpha/lab/two words.md': '',
    '/work/alpha/lab/100% done.md': '',
    '/work/alpha/lab/[slug].ts': '',
    '/work/alpha/lab/caf\u00E9.md': '',
    '/work/alpha/lab/zoe\u0308.md': '',
  }),
  planWordsOf(ontology),
  gitOver({ tops: ['/work/alpha/'], files: {} }),
);

/** The graph of one work plan with these lines in its front matter, the first of them on line 5. */
const graphOf = async (...lines: readonly string[]): Promise<PlanningGraph> =>
  graphSavedWith('\n', ...lines);

/** The places that one work plan names of these, which are said to be its own file, as it lies in a folder of plans. */
async function ownAmong(...paths: readonly string[]): Promise<readonly string[]> {
  const text = [
    ['---', `id: ${WORK_PLAN}`, 'type: WorkPlan', 'title: Paths', 'writes:'].join('\n'),
    ...paths.map((path) => `  - ${JSON.stringify(path)}`),
    '---\n\n# Paths\n\nIt names places.\n',
  ].join('\n');
  const plan = {
    repository: 'alpha',
    path: '.plans/work/one.md',
    pathInGraph: 'work/one.md',
    text,
  };
  const { quads } = unwrap(
    await buildGraph(
      { repositories: ['alpha'], plans: [plan], records: [], main: [], lists: NO_LISTS },
      ontology,
      places,
    ),
  );
  const own = new Set(
    quads
      .filter(
        ({ predicate, object }) =>
          predicate.value === `${PLAN}fileOf` && object.value === `${PLAN_BASE}${WORK_PLAN}`,
      )
      .map(({ subject }) => subject.value),
  );
  return quads
    .filter(
      ({ subject, predicate }) => predicate.value === `${PLAN}placeName` && own.has(subject.value),
    )
    .map(({ object }) => object.value);
}

/** The same, of a file in which this ends each line. */
async function graphSavedWith(end: string, ...lines: readonly string[]): Promise<PlanningGraph> {
  const typedText = [
    ['---', `id: ${WORK_PLAN}`, 'type: WorkPlan', 'title: Paths', ...lines, '---'].join('\n'),
    '# Paths\n\nIt names places.\n',
  ].join('\n\n');
  const text = typedText.replaceAll('\n', end);
  const plans = [{ repository: 'alpha', path: 'one.md', text }];
  return unwrap(
    await buildGraph(
      { repositories: ['alpha'], plans, records: [], main: [], lists: NO_LISTS },
      ontology,
      places,
    ),
  );
}

const valuesOf = ({ quads }: PlanningGraph, property: string): readonly string[] =>
  quads
    .filter(({ predicate }) => predicate.value === `${PLAN}${property}`)
    .map(({ object }) => object.value)
    .toSorted(inOrder);

const typed = (field: string, path: string): string => `${field}: ${JSON.stringify(path)}`;

describe('the form in which paths are compared', () => {
  it.each([
    ['a folder without its slash', 'alpha/lab/tools', 'alpha/lab/tools/'],
    ['another letter case', 'alpha/Lab/New.md', 'alpha/lab/new.md'],
    ['a letter and its accent typed as two', 'alpha/lab/cafe\u0301.md', 'alpha/lab/caf\u00E9.md'],
  ])('is one for %s', async (_what, one, other) => {
    const graph = await graphOf(typed('writes', one), typed('path', other));

    expect(valuesOf(graph, 'placeName')).toHaveLength(2);
    expect(new Set(valuesOf(graph, 'placeKey')).size).toBe(1);
    expect(valuesOf(graph, 'placeFault')).toStrictEqual([]);
  });

  it('is another for a file whose name only starts as the folder does', async () => {
    const graph = await graphOf(
      typed('writes', 'alpha/lab/tools'),
      typed('path', 'alpha/lab/tools-2'),
    );

    expect(valuesOf(graph, 'placeKey')).toStrictEqual(['alpha/lab/tools-2/', 'alpha/lab/tools/']);
  });
});

describe('a place that is there', () => {
  it.each([
    ['alpha/lab/tools/', 'alpha/lab/tools/'],
    ['alpha/lab/tools', 'alpha/lab/tools/'],
    ['alpha/lab/two words.md', 'alpha/lab/two words.md'],
    ['alpha/lab/100% done.md', 'alpha/lab/100% done.md'],
    ['alpha/lab/[slug].ts', 'alpha/lab/[slug].ts'],
    ['alpha/lab/cafe\u0301.md', 'alpha/lab/caf\u00E9.md'],
    ['alpha/lab/zo\u00EB.md', 'alpha/lab/zoe\u0308.md'],
  ])('is found, with no fault, where it is named %s', async (path, name) => {
    const graph = await graphOf(typed('path', path));

    expect(valuesOf(graph, 'foundAs')).toStrictEqual([name]);
    expect(valuesOf(graph, 'placeFault')).toStrictEqual([]);
  });

  it('is not found under another letter case, which another computer would not find', async () => {
    expect(valuesOf(await graphOf(typed('path', 'alpha/LAB/tools/')), 'foundAs')).toStrictEqual([]);
  });
});

describe('the file of the plan itself', () => {
  it('is known by its path from the top of its own repository', async () => {
    expect(await ownAmong('alpha/.plans/work/one.md')).toStrictEqual(['alpha/.plans/work/one.md']);
  });

  it.each([
    ['its path from the folder of plans', 'alpha/work/one.md'],
    ['a file that ends as it does in another folder', 'alpha/lab/.plans/work/one.md'],
    ['a file at the same path of another repository', 'beta/.plans/work/one.md'],
    ['the folder that it lies in', 'alpha/.plans/work/'],
  ])('is not %s', async (_what, path) => {
    expect(await ownAmong(path)).toStrictEqual([]);
  });
});

describe('a wrong path', () => {
  it.each([
    ['a repository alone', 'alpha/', 'names a repository and nothing in it'],
    ['a repository without its slash', 'alpha', 'names a repository and nothing in it'],
    ['no repository', '/lab/one.md', 'does not start with the name of a repository'],
    ['a web address', 'https://example.org/one', 'does not start with the name of a repository'],
    ['a pattern', 'alpha/lab/*.md', 'holds `*`, `?` or a back stroke'],
    [
      'a pattern in braces',
      'alpha/lab/{one,two}.md',
      'holds braces, and there is nothing of that name',
    ],
    ['a back stroke', 'alpha/lab\\one.md', 'holds `*`, `?` or a back stroke'],
    ['a percent code', 'alpha/lab/two%20words.md', 'holds a percent code'],
    ['an invisible character', 'alpha/lab/o\u200Bne.md', 'holds the character U+200B'],
    ['a space that is no plain one', 'alpha/lab/two\u00A0words.md', 'holds the character U+00A0'],
    ['a space at the end of a name', 'alpha/lab /one.md', 'has a space where a name in it'],
    ['a heading of a file', 'alpha/lab/one.md#signs', 'holds `#` or `:`, which leads to a place'],
    ['a line of a file', 'alpha/lab/one.md:12', 'holds `#` or `:`, which leads to a place'],
    ['a way up', 'alpha/lab/../one.md', 'goes up, stays in place'],
    ['two slashes', 'alpha//one.md', 'goes up, stays in place'],
  ])('is told with its line: %s', async (_what, path, why) => {
    const graph = await graphOf(
      typed('path', 'alpha/lab/tools/'),
      'writes:',
      `  - ${JSON.stringify(path)}`,
    );

    expect(valuesOf(graph, 'placeFault')).toStrictEqual([
      expect.stringMatching(/^Line 7: `.*\. .*\.$/u),
    ]);
    expect(valuesOf(graph, 'placeFault')[0]).toContain(`\`${path}\` ${why}`);
    expect(valuesOf(graph, 'faultOf')).toStrictEqual([`${PLAN_BASE}${WORK_PLAN}`]);
  });

  it.each(['alpha/lab/tools', 'alpha/lab/tools/', 'alpha/lab/new/'])(
    'is a folder that is to be run: %s',
    async (path) => {
      expect(valuesOf(await graphOf(typed('runs', path)), 'placeFault')).toStrictEqual([
        `Line 5: \`${path}\` is a folder, and what is run is a file. Name the file.`,
      ]);
      expect(valuesOf(await graphOf(typed('writes', path)), 'placeFault')).toStrictEqual([]);
    },
  );

  it.each(['\n', '\r\n', '\r'])(
    'is told with its line in the last field of a file whose lines end with %j',
    async (end) => {
      const graph = await graphSavedWith(end, typed('path', 'alpha/lab/tools/'), 'writes: alpha/*');

      expect(valuesOf(graph, 'placeFault')).toStrictEqual([
        expect.stringMatching(/^Line 6: `alpha\/\*` /u),
      ]);
    },
  );

  it('is no pattern where nobody looked whether a file has that name', async () => {
    const graph = await graphOf(typed('writes', 'beta/app/{slug}.ts'));

    expect(valuesOf(graph, 'placeFault')).toStrictEqual([]);
  });

  it('is told once for each field that has it, with every line of it', async () => {
    const graph = await graphOf(
      'writes:',
      '  - alpha/*',
      '  - >-',
      '    alpha/*',
      'script: alpha/*',
    );
    const cause =
      '`alpha/*` holds `*`, `?` or a back stroke, so it is a pattern or no path. Name each file, or their folder, with `/` between the names.';

    expect(valuesOf(graph, 'placeFault')).toStrictEqual([
      `Line 9: ${cause}`,
      `Lines 6 and 7: ${cause}`,
    ]);
  });
});
