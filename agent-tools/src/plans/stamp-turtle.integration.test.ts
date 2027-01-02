/** Proves, over a tree in memory, what the stamp writes into a plan that is held as Turtle, and what it leaves. */

import { unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { stamp as stampPage } from './stamp.js';
import { stampTurtle } from './stamp-turtle.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import { ontologyFiles } from './test-helpers/samples.js';
import { treeOf, withSlashes } from './test-helpers/tree.js';
import { PLAN, PLAN_BASE, RDF_TYPE, VERSION_BASE } from './vocabulary.js';

const FILE = '/plans/a.ttl';
const PLAN_ID = '01900000-0000-7000-8000-000000000002';
const PART_ID = '01900000-0000-7000-8000-000000000003';
const YES_ID = '01900000-0000-7000-8000-000000000005';
const OTHER_YES_ID = '01900000-0000-7000-8000-000000000006';
/** A version of some other text. */
const OLD = '01900000-0000-7000-8000-00000000000a';

const versioned = { '@type': '@id', '@context': { '@base': VERSION_BASE } };
/** The fields that the stamp treats in a way of their own, as the real context has them. */
const WORDS = JSON.stringify({
  JobCard: `${PLAN}JobCard`,
  version: { '@id': `${PLAN}hasVersion`, ...versioned },
  agreed: {
    '@id': `${PLAN}hasAgreement`,
    '@context': {
      at: { '@id': `${PLAN}yesAt`, '@type': 'http://www.w3.org/2001/XMLSchema#dateTime' },
      version: { '@id': `${PLAN}agreesTo`, ...versioned },
    },
  },
}).slice(1, -1);

const TERMS = `/repo/${ONTOLOGY}/planning.ttl`;
const tree = {
  ...ontologyTree,
  [`/repo/${ONTOLOGY}/context.jsonld`]: ontologyFiles.context.text.replace(
    `"version":"${PLAN}hasVersion"`,
    WORDS,
  ),
  [TERMS]: `${ontologyTree[TERMS] ?? ''}
plan:JobCard a owl:Class ; rdfs:subClassOf plan:Plan .
plan:hasAgreement rdfs:subPropertyOf plan:holds .
`,
  '/.agent/plans/repositories.json': JSON.stringify({
    read_with: ['alpha'],
  }),
};

/** The same ontology, for the stamp of a page. */
const ontology = unwrap(
  readOntology({
    ...ontologyFiles,
    context: { path: 'context.jsonld', text: tree[`/repo/${ONTOLOGY}/context.jsonld`] ?? '' },
    terms: ontologyFiles.terms.map((file) =>
      file.path === 'planning.ttl' ? { ...file, text: tree[TERMS] ?? '' } : file,
    ),
  }),
);

interface Run extends CommandResult {
  readonly written: Readonly<Record<string, string>>;
}

/** Stamp the plans of a tree that holds this file, and more. */
async function stamp(
  text: string,
  file = FILE,
  more: Readonly<Record<string, string>> = {},
): Promise<Run> {
  const files = { ...tree, [file]: text, ...more };
  const written: Record<string, string> = {};
  let given = 0;
  const result = await runPlansCommand({
    argv: ['--stamp', '--root', 'alpha=/plans'],
    cwd: '/repo',
    mint: {
      now: Date.parse('2026-01-02T09:00:00Z'),
      digits: (count) => String((given += 1)).padStart(count, '0'),
    },
    fileSystem: {
      ...treeOf(files),
      writeFile: async (place, put) => {
        written[withSlashes(place)] = put;
      },
    },
    runGit: gitOver({ tops: ['/'], files }),
  });
  return { ...result, written };
}

const PREFIXES = `@prefix v: <${VERSION_BASE}> .
@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
`;

const TURTLE = `${PREFIXES}
# The version was v:${OLD} ; it is a plan.
:${PLAN_ID}
  a p:WorkPlan ;
  p:hasVersion v:${OLD} ; # by the stamp
  p:title "Mend; the lamp. p:hasVersion v:${OLD}" ;
  p:hasCriterion :${PART_ID} ;
  p:summary """It is "mended".

p:hasVersion v:${OLD} .""" .

:${PART_ID} p:text 'It\\'s so' .
`;

const pageWith = (more: string): string => `---
id: ${PLAN_ID}
type: WorkPlan
title: 'Mend; the lamp. p:hasVersion v:${OLD}'
${more}criteria:
- id: ${PART_ID}
  text: It's so
---

# Mend; the lamp. p:hasVersion v:${OLD}

It is "mended".

p:hasVersion v:${OLD} .
`;

/** An address with its first letter spelled with an escape. */
const escaped = (address: string): string => address.replace('h', String.raw`\u0068`);

const UUID = '[0-9a-f-]{36}';

/** The versions in a text that are not the old one, by the field or the property that gives them. */
const newIn = (text = '', word = 'hasVersion v:'): string | undefined =>
  [...text.matchAll(new RegExp(`${word}(${UUID})`, 'gu'))]
    .map(([, version]) => version)
    .find((version) => version !== OLD);

/** The mark of a text that a version carries, without the time and the chance that are in it too. */
const markIn = (version = ''): string => version.slice(-16);

/** What the file holds after the stamp, where it is written. */
const stamped = async (text: string): Promise<string> => {
  const { written, ...run } = await stamp(text);
  expect({ ...run, files: Object.keys(written) }).toMatchObject({
    exitCode: 0,
    errors: [],
    files: [FILE],
  });
  return written[FILE] ?? '';
};

/** The page of the same plan, stamped. */
const stampedPage = async (text: string): Promise<string> =>
  unwrap(
    await stampPage(
      { repository: 'alpha', path: 'a.md', text },
      { now: Date.parse('2026-01-02T09:00:00Z'), digits: (count) => '1'.repeat(count) },
      ontology,
    ),
  );

const agreement = (version: string, id = YES_ID): string =>
  `:${id} p:yesAt "2026-01-01T09:00:00Z"^^xsd:dateTime ; p:agreesTo v:${version} .\n`;
const agreed = (version: string): string =>
  TURTLE.replace('p:title', `p:hasAgreement :${YES_ID} ;\n  p:title`) + agreement(version);

describe('the stamp of a plan in Turtle', () => {
  it('gives a changed plan the version that its page gets, and changes nothing else in the text', async () => {
    const text = await stamped(TURTLE);
    const page = await stampedPage(pageWith(''));
    const version = newIn(text);

    expect(version).toBeDefined();
    expect(markIn(version)).toBe(markIn(newIn(page, 'version: ')));
    expect(text).toBe(
      TURTLE.replace(`v:${OLD} ; # by the stamp`, `v:${version ?? ''} ; # by the stamp`),
    );
  });

  it('names what it stamped, and leaves alone and unnamed a plan that has its version', async () => {
    const first = await stamp(TURTLE);
    const second = await stamp(first.written[FILE] ?? '');

    expect(first.output).toStrictEqual([
      'alpha: read with alpha',
      'Stamped 1 of 1 plans',
      '- alpha/plans/a.ttl',
    ]);
    expect(second).toStrictEqual({
      exitCode: 0,
      errors: [],
      output: ['alpha: read with alpha', 'Stamped 0 of 1 plans'],
      written: {},
    });
  });

  it.each([
    [
      'other names for the prefixes, on one line',
      `PREFIX ver: <${VERSION_BASE}> prefix x: <${PLAN_BASE}> @prefix q: <${PLAN}> . x:${PLAN_ID} q:hasVersion ver:${OLD};a q:WorkPlan;q:title "One".`,
      `ver:${OLD}`,
      'ver:',
    ],
    [
      'whole addresses, one statement at a time',
      `<${PLAN_BASE}${PLAN_ID}> a <${PLAN}WorkPlan> .\n<${PLAN_BASE}${PLAN_ID}> <${PLAN}title> "One" .\n<${PLAN_BASE}${PLAN_ID}> <${PLAN}hasVersion> <${VERSION_BASE}${OLD}> .`,
      `<${VERSION_BASE}${OLD}>`,
      `<${VERSION_BASE}`,
    ],
    [
      'addresses from a base',
      `@base <${PLAN_BASE}> .\n@prefix p: <${PLAN}> .\n<${PLAN_ID}> a p:WorkPlan ; p:title "One" ; p:hasVersion <version/${OLD}> .`,
      `<version/${OLD}>`,
      `<${VERSION_BASE}`,
    ],
    [
      'addresses that are spelled with an escape',
      `<${escaped(PLAN_BASE + PLAN_ID)}> <${escaped(RDF_TYPE)}> <${PLAN}WorkPlan> ; <${escaped(PLAN)}hasVersion> <${escaped(VERSION_BASE + OLD)}> .`,
      `<${escaped(VERSION_BASE + OLD)}>`,
      `<${VERSION_BASE}`,
    ],
    [
      'a byte-order mark at its start',
      `\uFEFF<${PLAN_BASE}${PLAN_ID}> a <${PLAN}WorkPlan> ; <${PLAN}hasVersion> <${VERSION_BASE}${OLD}> .`,
      `<${VERSION_BASE}${OLD}>`,
      `<${VERSION_BASE}`,
    ],
  ])('finds the version in a file with %s', async (_, turtle, old, start) => {
    const [before = '', after = ''] = turtle.split(old);
    const text = await stamped(turtle);

    expect(text.startsWith(`${before}${start}`)).toBe(true);
    expect(text.endsWith(after)).toBe(true);
    expect(text).not.toContain(OLD);
    expect(await stamp(text)).toMatchObject({ exitCode: 0, written: {} });
  });

  it.each([
    ['under the type, set in as it is', '\n  a p:WorkPlan', '\n  a p:WorkPlan ;\n  '],
    ['beside the type, on one line', ' a p:WorkPlan', ' a p:WorkPlan ; '],
  ])('gives a plan with no version one %s', async (_, type, before) => {
    const none = TURTLE.replace('\n  a p:WorkPlan', type).replace(
      `\n  p:hasVersion v:${OLD} ; # by the stamp`,
      '',
    );
    const text = await stamped(none);

    expect(text).toBe(none.replace(type, `${before}p:hasVersion v:${newIn(text) ?? 'none'}`));
    expect(await stamp(text)).toMatchObject({ exitCode: 0, written: {} });
  });

  it('puts the version of what is agreed where the author asks, as on a page', async () => {
    const text = await stamped(agreed('new'));
    const yes = `agreed:\n  id: ${YES_ID}\n  at: 2026-01-01T09:00:00Z\n  version: new\n`;
    const page = await stampedPage(pageWith(yes));
    const given = newIn(text, 'agreesTo v:');

    expect(given).toBeDefined();
    expect(markIn(given)).toBe(markIn(newIn(page, ' {2}version: ')));
    expect(text).not.toContain('v:new');
  });

  it('changes no agreement that has its version', async () => {
    expect(await stamped(agreed(OLD))).toContain(agreement(OLD));
  });

  it('puts it into a plan that has its version, gives that plan another, and changes nothing else', async () => {
    const current = await stamped(TURTLE);
    const withYes =
      current.replace('p:title', `p:hasAgreement :${YES_ID} ;\n  p:title`) + agreement('new');
    const text = await stamped(withYes);

    expect(newIn(text)).not.toBe(newIn(current));
    expect(text).toBe(
      withYes
        .replace(agreement('new'), agreement(newIn(text, 'agreesTo v:') ?? 'none'))
        .replace(newIn(current) ?? 'none', newIn(text) ?? 'none'),
    );
    expect(await stamp(text)).toMatchObject({ exitCode: 0, written: {} });
  });

  it('fills the one of two agreements that asks for it, and leaves the one that has its version', async () => {
    const both = agreed(OLD).replace(`:${YES_ID} ;`, `:${YES_ID}, :${OTHER_YES_ID} ;`);
    const two = both + agreement('new', OTHER_YES_ID);
    const text = await stamped(two);

    expect(text).toBe(
      two
        .replace(`v:${OLD} ; # by`, `v:${newIn(text) ?? 'none'} ; # by`)
        .replace('v:new', `v:${newIn(text, 'agreesTo v:') ?? 'none'}`),
    );
  });

  it('gives a job card an address from its text, wherever that stands, and keeps it while the text is the same', async () => {
    const card = `${TURTLE.replace('WorkPlan', 'JobCard')}:${PLAN_ID} p:intent "It works." .\n`;
    const text = await stamped(card);
    const id = newIn(text, '\\n:') ?? 'none';

    expect(text).not.toContain(PLAN_ID);
    expect(text.split(`\n:${id}`)).toHaveLength(3);
    expect(markIn(id)).toBe(markIn(newIn(text)));
    expect(await stamp(text)).toMatchObject({ exitCode: 0, written: {} });
  });

  it.each([
    [
      'a part whose address is to be given',
      TURTLE.replaceAll(PART_ID, 'new'),
      /new-id: .*`new`.*`pnpm agent-tools:plans --ids 1`/u,
    ],
    [
      'two versions',
      TURTLE.replace(`v:${OLD} ; #`, `v:${OLD}, v:${PART_ID} ; #`),
      /bad-value: .*2 versions.*`hasVersion`/u,
    ],
    ['an id that is none', TURTLE.replaceAll(PART_ID, 'two'), /bad-id: (?!Line)/u],
    [
      'an agreement to an old version and to a new one',
      agreed(`${OLD}, v:new`),
      /bad-value: .*2 versions.*`agreesTo`/u,
    ],
    [
      'a version that stands in a named graph',
      TURTLE.replace(`p:hasVersion v:${OLD} ; # by the stamp`, '').concat(
        `:g { :${PLAN_ID} p:hasVersion v:${OLD} . }\n`,
      ),
      /no-place: .*as it was.*`hasVersion`/u,
    ],
    [
      'an address of something else that would be changed with that of the card',
      `${TURTLE.replace('WorkPlan', 'JobCard')}@base <${PLAN_BASE.replace('example', 'EXAMPLE')}> .\n:${PLAN_ID} p:serves <${PLAN_ID}> .\n`,
      /no-place: .*as it was.*`@base`/u,
    ],
  ])(
    'leaves the file as it was, and says by its path what to do, with %s',
    async (_, text, why) => {
      const { exitCode, output, written } = await stamp(text);

      expect({ exitCode, written }).toStrictEqual({ exitCode: 1, written: {} });
      expect(output).toContain('Not stamped (1)');
      expect(output.at(-1)).toMatch(/^- alpha\/plans\/a\.ttl: /u);
      expect(output.at(-1)).toMatch(why);
    },
  );

  it('names what is wrong with a plan in entries that has an unknown type and an unknown field', async () => {
    const turtle = `${PREFIXES}
:${PLAN_ID} a p:WorkPlam ; p:title "One" ; p:colour "red" .
:i1 a p:Entry ; p:entryOf :${PLAN_ID} ; p:ofField p:summary ; p:place 1 ; p:text "It is so." .
`;
    const result = await stampTurtle(
      { repository: 'alpha', path: 'a.ttl', text: turtle },
      { now: 0, digits: (count) => '0'.repeat(count) },
      unwrap(readOntology(ontologyFiles)),
    );

    expect(
      unwrapErr(result)
        .map(({ message }) => message)
        .join('\n'),
    ).toContain('colour is not a field here');
  });

  it('names each file that cannot be read, and stamps the others', async () => {
    const broken = TURTLE.replace('a p:WorkPlan ;', 'a p:WorkPlan');
    const { exitCode, errors, output, written } = await stamp(TURTLE, FILE, {
      '/plans/b.ttl': broken,
      '/docs/c.ttl': broken,
    });

    expect({ exitCode, errors }).toStrictEqual({ exitCode: 1, errors: [] });
    expect(Object.keys(written)).toStrictEqual([FILE]);
    expect(output).toContain('Stamped 1 of 3 plans');
    expect(output.slice(-3)).toStrictEqual([
      'Not stamped (2)',
      expect.stringMatching(/^- alpha\/docs\/c\.ttl: bad-turtle: /u),
      expect.stringMatching(/^- alpha\/plans\/b\.ttl: bad-turtle: /u),
    ]);
  });
});
