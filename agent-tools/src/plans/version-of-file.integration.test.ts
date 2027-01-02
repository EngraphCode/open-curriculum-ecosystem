/** Proves that the version of a plan in Turtle covers what its file says and its page cannot, today and as main held it, and that an agreement does not. */

import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import { runPlansCommand } from './command.js';
import { inOrder } from './in-order.js';
import { planWordsOf } from './plan-words.js';
import { stampTurtle } from './stamp-turtle.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import { CRITERION, DELIVERY_PLAN, NOW, ontologyFiles, WORK_PLAN } from './test-helpers/samples.js';
import { treeOf } from './test-helpers/tree.js';
import { deliveryPlanTurtle } from './test-helpers/turtle-samples.js';
import { pageAsRead } from './turtle-page.js';
import { PLAN, PLAN_BASE, VERSION_BASE } from './vocabulary.js';

const PLANS = '/alpha/.agent/plans/tiers';
const LISTS = JSON.stringify({ read_with: ['alpha'] });
const idOf = (end: string): string => `01900000-0000-7000-8000-0000000000${end}`;
const ONE = idOf('e0');
const TWO = idOf('e1');
const WAIT = idOf('e2');
const ORDER = idOf('e3');
const GAIN = idOf('a1');
const OTHER_GAIN = idOf('a2');
const YES = idOf('c1');

const TERMS = `
plan:whoGains rdfs:label "Who gains"@en ; rdfs:subPropertyOf plan:section .
plan:Gain a owl:Class .
plan:hasGain a owl:ObjectProperty .
plan:hasAgreement rdfs:subPropertyOf plan:holds .
plan:gainNotRead a owl:DatatypeProperty .
plan:who a owl:DatatypeProperty .
plan:when a owl:DatatypeProperty .
plan:value a owl:DatatypeProperty .
`;

const versioned = { '@type': '@id', '@context': { '@base': VERSION_BASE } };
const AGREED = JSON.stringify({
  version: { '@id': `${PLAN}hasVersion`, ...versioned },
  agreed: {
    '@id': `${PLAN}hasAgreement`,
    '@context': { version: { '@id': `${PLAN}agreesTo`, ...versioned } },
  },
}).slice(1, -1);

const files = {
  ...ontologyFiles,
  context: {
    ...ontologyFiles.context,
    text: ontologyFiles.context.text
      .replace('"Intent":', `"Who gains":"${PLAN}whoGains","Intent":`)
      .replace(`"version":"${PLAN}hasVersion"`, AGREED),
  },
  terms: ontologyFiles.terms.map(({ path, text }) => ({
    path,
    text: path === 'planning.ttl' ? `${text}${TERMS}` : text,
  })),
};
const ontology = unwrap(readOntology(files));

const PREFIXES = `@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
@prefix v: <${VERSION_BASE}> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
`;
const CUT = `p:place 1 ; p:text "They agree: one list." `;
const TELLS = `; p:tellsWait :${WAIT} `;
const TOLD = `:${WAIT} a p:ToldWait ; p:firstThing :meeting ; p:thenThing :${WORK_PLAN} ; p:holdsBack p:toStart .\n`;

/** The statements of the plan, each of which can stand anywhere in its file. */
const SAID: readonly string[] = [
  `:${WORK_PLAN} a p:WorkPlan ;
  p:title "Write the terms" ;
  p:serves :${DELIVERY_PLAN} ;
  p:hasCriterion :${CRITERION} ;
  p:hasAgreement :${YES} ;
  p:agreedAt "2026-01-01T09:00:00Z"^^xsd:dateTime ;
  p:summary "They are written down." .
`,
  `:${YES} p:agreesTo v:new .\n`,
  `:${CRITERION} p:text "The terms load." .\n`,
  `:${ONE} a p:Entry ; p:entryOf :${WORK_PLAN} ; p:ofField p:intent ; ${CUT}; p:readAs p:asOrder ${TELLS}.\n`,
  TOLD,
  `:${ORDER} a p:ListOrder ; p:orderIn :${WORK_PLAN} ; p:orderOf p:hasCriterion ; p:inOrder false .\n`,
  `:${WORK_PLAN} p:hasGain :${GAIN} , :${OTHER_GAIN} .\n`,
  `:${GAIN} a p:Gain ; p:place 1 ; p:who "A member" ; p:when "It rains." ; p:value "Stay in." .\n`,
  `:${OTHER_GAIN} a p:Gain ; p:place 2 ; p:who "A guest" ; p:when "It is late." ; p:value "Go home." .\n`,
];
const TEXT = PREFIXES + SAID.join('');

const MINT = { now: Date.parse(NOW), digits: (count: number) => '0'.repeat(count) };
const fileOf = (text: string) => ({ repository: 'alpha', path: 'work-plan.ttl', text });
const stamped = async (text: string): Promise<string> =>
  unwrap(await stampTurtle(fileOf(text), MINT, ontology));

/** What a stamped file has for its version, or for that of what is agreed. */
const given = (text: string, property: 'hasVersion' | 'agreesTo'): string | undefined =>
  new RegExp(`p:${property} (?:v:|<${VERSION_BASE})([0-9a-f-]{36})`, 'u').exec(text)?.[1];

/** The page without its two versions. */
const pageOf = async (text: string): Promise<string | undefined> => {
  const page = unwrap(
    await pageAsRead(fileOf(text), planWordsOf(ontology).page, '/alpha/work-plan.ttl'),
  );
  return page?.text.replaceAll(/version: .*$/gmu, '');
};

/** Make each of these changes, for which the text has one place. */
const changed = (text: string, changes: readonly (readonly [string, string])[]): string =>
  changes.reduce((now, [from, to]) => {
    expect(now.split(from)).toHaveLength(2);
    return now.replace(from, () => to);
  }, text);

const exchanged = (text: string): string =>
  text.replaceAll(GAIN, 'held').replaceAll(OTHER_GAIN, GAIN).replaceAll('held', OTHER_GAIN);

const FAULTS: readonly (readonly [string, (text: string) => string])[] = [
  [
    'one entry is cut into two, whose text is the same',
    (text) =>
      changed(text, [
        [
          `:${ONE} a p:Entry`,
          `:${TWO} a p:Entry ; p:entryOf :${WORK_PLAN} ; p:ofField p:intent ; p:place 2 ; p:layoutBefore " " ; p:text "one list." .\n:${ONE} a p:Entry`,
        ],
        [CUT, 'p:place 1 ; p:text "They agree:" '],
      ]),
  ],
  [
    'a wait that an entry tells is taken out',
    (text) =>
      changed(text, [
        [TELLS, ''],
        [TOLD, ''],
      ]),
  ],
  ['an entry is read as something else', (text) => changed(text, [['p:asOrder', 'p:asFact']])],
  ['a list is in order', (text) => changed(text, [['p:inOrder false', 'p:inOrder true']])],
  ['two gains exchange their ids', exchanged],
];

/** A text of more than one line, by where it stands. The one is beside the page of the plan, and the other is in it. */
const OF_LINES: readonly (readonly [string, readonly [string, string]])[] = [
  ['round an entry', [TELLS, `; p:layoutAfter """\n""" ${TELLS}`]],
  ['in a part', ['"The terms load."', '"""The terms load.\nThey are read."""']],
];

/** A rule that finds each plan whose version is not of the mark of its text, and each whose mark is not that which main has. */
const RULE = {
  [`/repo/${ONTOLOGY}/queries/rules/mark-differs.rq`]: `PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ?message
WHERE {
  {
    ?subject a plan:WorkPlan ; plan:hasVersion ?version .
    ?mark plan:markOf ?subject ; plan:textMark ?now .
    FILTER(CONCAT(SUBSTR(STR(?version), STRLEN(STR(?version)) - 15, 3), SUBSTR(STR(?version), STRLEN(STR(?version)) - 11)) != ?now)
    BIND("its version is of another text" AS ?message)
  } UNION {
    ?subject a plan:WorkPlan .
    ?mark plan:markOf ?subject ; plan:textMark ?now .
    GRAPH plan:onMain { ?mark plan:textMark ?was }
    FILTER(?was != ?now)
    BIND("main has it with another mark" AS ?message)
  }
}
`,
};

/** What the command finds in the plan, where main has this. */
const found = async (text: string, before: string): Promise<readonly string[]> => {
  const tree = {
    ...ontologyTree,
    ...RULE,
    ...Object.fromEntries(
      [files.context, ...files.terms].map((file) => [`/repo/${ONTOLOGY}/${file.path}`, file.text]),
    ),
    '/alpha/.agent/plans/repositories.json': LISTS,
    [`${PLANS}/delivery-plan.ttl`]: deliveryPlanTurtle,
    [`${PLANS}/work-plan.ttl`]: text,
  };
  const onMain = {
    '.agent/plans/repositories.json': LISTS,
    '.agent/plans/tiers/delivery-plan.ttl': deliveryPlanTurtle,
    '.agent/plans/tiers/work-plan.ttl': before,
  };
  const { errors, output } = await runPlansCommand({
    argv: ['--root', `alpha=${PLANS}`],
    cwd: '/repo',
    mint: MINT,
    fileSystem: { ...treeOf(tree), writeFile: async () => undefined },
    runGit: gitOver({ tops: ['/alpha/'], files: tree, onMain }),
  });
  expect(errors).toStrictEqual([]);
  return output.flatMap((line) => /mark-differs: (.*?)(?: \[|$)/u.exec(line)?.[1] ?? []);
};

describe('the version of a plan in Turtle', () => {
  it.each(FAULTS)('is another where %s, and the page and the agreement stay', async (_, change) => {
    const before = await stamped(TEXT);
    const after = await stamped(change(before));

    expect(await pageOf(after)).toBe(await pageOf(before));
    expect(given(before, 'hasVersion')).toBeDefined();
    expect(given(after, 'hasVersion')).not.toBe(given(before, 'hasVersion'));
    expect(given(await stamped(change(TEXT)), 'agreesTo')).toBe(given(before, 'agreesTo'));
  });

  it('is the same where the statements stand in another order', async () => {
    const turned = PREFIXES + SAID.toReversed().join('');

    expect(given(await stamped(turned), 'hasVersion')).toBe(
      given(await stamped(TEXT), 'hasVersion'),
    );
  });

  it.each(OF_LINES)('is the same where a line %s ends in another way', async (_, lines) => {
    const before = await stamped(changed(TEXT, [lines]));
    const windows = before.replaceAll('\n', '\r\n');
    const returns = before.replaceAll('\n', '\r');

    expect(given(await stamped(windows), 'hasVersion')).toBe(given(before, 'hasVersion'));
    expect(given(await stamped(returns), 'hasVersion')).toBe(given(before, 'hasVersion'));
    expect(await found(windows, before)).toStrictEqual([]);
  });

  it('is of the mark that the check works out, for the plan of today and for that of main', async () => {
    const text = await stamped(TEXT);

    expect(await found(text, text)).toStrictEqual([]);
  });

  it.each(FAULTS)('is told where it is kept and %s', async (_, change) => {
    const before = await stamped(TEXT);

    expect((await found(change(before), before)).toSorted(inOrder)).toStrictEqual([
      'its version is of another text',
      'main has it with another mark',
    ]);
  });
});
