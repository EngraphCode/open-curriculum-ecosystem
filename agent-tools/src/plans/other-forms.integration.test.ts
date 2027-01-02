/** Proves, from source and over a tree in memory, that a plan outside the folder of plans is found by what its file says: however that writes its addresses, and in whichever form of the same data it is. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { CRITERION, NOW, WORK_PLAN } from './test-helpers/samples.js';
import { deliveryPlanTurtle, workPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf } from './test-helpers/tree.js';
import { PLAN, PLAN_BASE, RDF_TYPE } from './vocabulary.js';

type Tree = Readonly<Record<string, string>>;

const PLANS = '/alpha/.agent/plans/tiers';

const alpha: Tree = {
  ...ontologyTree,
  '/alpha/.agent/plans/repositories.json': JSON.stringify({ read_with: ['alpha'] }),
  [`${PLANS}/delivery-plan.ttl`]: deliveryPlanTurtle,
};

/** Run over `alpha` with these files in it too, of which some are links. */
async function run(more: Tree, links: readonly string[] = []): Promise<CommandResult> {
  const files = { ...alpha, ...more };
  return runPlansCommand({
    argv: ['--root', `alpha=${PLANS}`],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files, links), writeFile: async () => undefined },
    runGit: gitOver({ tops: ['/alpha/'], files }),
  });
}

/** Each line of a print on a file that is not read as a plan. */
const unreadIn = ({ output }: CommandResult): readonly string[] =>
  output.filter((line) =>
    /^- alpha\/\S+: (?:bad-turtle|form-not-read|plan-not-turtle): /u.test(line),
  );

/** A statement in N-Triples, which is TriG, N-Quads and N3 too. */
const TRIPLE = `<${PLAN_BASE}${WORK_PLAN}> <${RDF_TYPE}> <${PLAN}WorkPlan>`;

const json = (value: unknown): string => JSON.stringify(value);

describe('a plan whose addresses are written in a shorter way', () => {
  /** A plan with a fault, so that the print names it where it was read. */
  const faulty = workPlanTurtle({ proofKind: 'reading' });
  const heading = faulty.slice(0, faulty.indexOf('@prefix xsd'));

  it.each([
    [
      'with a base address, and prefixes relative to it',
      '@base <https://example.org/oce/> .\n@prefix : <planning/> .\n@prefix p: <planning#> .\n',
    ],
    [
      'with a letter of its prefixes escaped',
      heading.replaceAll('/planning', String.raw`/pl\u0061nning`),
    ],
  ])('is read outside the folder of plans, %s', async (_, prefixes) => {
    const { exitCode, output } = await run({
      '/alpha/docs/a.ttl': faulty.replace(heading, prefixes),
    });

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('(alpha/docs/a.ttl) at ');
  });
});

describe('a plan in another form of the same data', () => {
  it.each<[string, string, string]>([
    ['N-Triples', 'a.nt', `${TRIPLE} .`],
    ['N-Triples, under an ending in capitals', 'a.NT', `${TRIPLE} .`],
    ['N-Quads', 'a.nq', `${TRIPLE} <https://example.org/ours> .`],
    ['TriG', 'a.trig', `<https://example.org/ours> { ${TRIPLE} }`],
    ['N3', 'a.n3', `${TRIPLE} .`],
    [
      'JSON-LD',
      'a.jsonld',
      json({ '@id': `${PLAN_BASE}${WORK_PLAN}`, '@type': `${PLAN}WorkPlan` }),
    ],
    [
      'JSON-LD, with words and addresses of its own',
      'a.jsonld',
      json({
        '@context': { kind: '@type', p: PLAN },
        '@graph': [{ '@id': 'the-work', kind: 'p:WorkPlan' }],
      }),
    ],
    [
      'JSON-LD, with a relative address and no base for it',
      'a.jsonld',
      json({ '@context': { '@base': null }, '@id': 'the-work', '@type': `${PLAN}WorkPlan` }),
    ],
    ['JSON-LD, in a list', 'a.jsonld', json([{ '@type': `${PLAN}WorkPlan` }])],
    [
      'N-Triples, with a field that only a plan has and no level',
      'a.nt',
      `<${PLAN_BASE}${WORK_PLAN}> <${PLAN}hasCriterion> <${PLAN_BASE}${CRITERION}> .`,
    ],
    [
      'N-Triples, under a level that is none',
      'a.nt',
      `${TRIPLE.replace('WorkPlan', 'WorkPaln')} .`,
    ],
  ])('is refused by one error that says what to do, in %s', async (_, name, text) => {
    for (const folder of ['docs', 'records/non-compliant-plans', '.agent/plans']) {
      const result = await run({ [`/alpha/${folder}/${name}`]: text });

      expect(result).toMatchObject({ exitCode: 1, errors: [] });
      expect(result.output).toContain('Errors (at least 1)');
      expect(unreadIn(result)).toStrictEqual([
        expect.stringContaining(
          `- alpha/${folder}/${name}: plan-not-turtle: It holds a plan, and a plan is Turtle, in the folder of plans,`,
        ),
      ]);
    }
  });

  it('is refused behind a symbolic link', async () => {
    const { exitCode, output } = await run({ '/alpha/docs/a.nt': '' }, ['/alpha/docs/a.nt']);

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(/^- alpha\/docs\/a\.nt: link: /mu);
  });
});

describe('a file of which nobody can tell whether it holds a plan', () => {
  it.each<[string, string, string, string]>([
    ['is no Turtle, and names no plan', 'a.ttl', 'a b', 'bad-turtle'],
    ['is no N-Triples', 'a.nt', 'a b', 'form-not-read'],
    [
      'has a rule of N3',
      'a.n3',
      `{ ?x a <${PLAN}Note> } => { ?x a <${PLAN}WorkPlan> } .`,
      'form-not-read',
    ],
    ['is no JSON', 'a.jsonld', '{', 'form-not-read'],
    ['is JSON with nothing that JSON-LD speaks of', 'a.jsonld', '"text"', 'form-not-read'],
    [
      'takes its words from another computer',
      'a.jsonld',
      json({ '@context': 'https://example.org/words.jsonld', '@type': 'WorkPlan' }),
      'form-not-read',
    ],
    [
      'has a space in the address of a plan, as JSON-LD',
      'a.jsonld',
      json({ '@id': 'the work', '@type': `${PLAN}WorkPlan` }),
      'form-not-read',
    ],
    [
      'has a space in its base address, as JSON-LD',
      'a.jsonld',
      json({
        '@context': { '@base': 'https://example.org/our plans/' },
        '@id': 'the-work',
        '@type': `${PLAN}WorkPlan`,
      }),
      'form-not-read',
    ],
    [
      'has a space in the name of a graph, as JSON-LD',
      'a.jsonld',
      json({ '@id': 'our plans', '@graph': [{ '@id': 'the-work', '@type': `${PLAN}WorkPlan` }] }),
      'form-not-read',
    ],
    ['is RDF/XML, which no program here reads', 'a.rdf', '<rdf:RDF/>', 'form-not-read'],
    ['is an ontology under the ending of OWL', 'a.owl', '<rdf:RDF/>', 'form-not-read'],
  ])('is refused where it %s', async (_, name, text, fault) => {
    const result = await run({ [`/alpha/docs/${name}`]: text });

    expect(result).toMatchObject({ exitCode: 1, errors: [] });
    expect(unreadIn(result)).toStrictEqual([
      expect.stringContaining(`- alpha/docs/${name}: ${fault}: `),
    ]);
  });
});

describe('a file that holds no plan, outside the folder of plans', () => {
  const OTHER = '<https://example.org/a> <https://example.org/b> "c"';

  it.each<[string, string, string]>([
    ['Turtle', 'a.ttl', `${OTHER} .`],
    ['N-Triples', 'a.nt', `${OTHER} .`],
    ['N-Triples, with a title of ours', 'a.nt', `<${PLAN_BASE}a> <${PLAN}title> "A" .`],
    ['TriG', 'a.trig', `<https://example.org/ours> { ${OTHER} }`],
    ['JSON-LD', 'a.jsonld', json({ '@id': 'https://example.org/a', 'https://example.org/b': 'c' })],
    [
      'a context of JSON-LD alone',
      'context.jsonld',
      json({ '@context': { WorkPlan: `${PLAN}WorkPlan` } }),
    ],
  ])('is passed over in %s', async (_, name, text) => {
    const { exitCode, errors } = await run({ [`/alpha/docs/${name}`]: text });

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 0, errors: [] });
  });
});
