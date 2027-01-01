/** Proves that a plan whose prose stands in entries is read as the same plan whole: its page, its marks and its answers. */

import { loadFrontMatter } from '@oaknational/graph-ingest/front-matter';
import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import { runPlansCommand } from './command.js';
import { formsOf } from './forms.js';
import { marksOf } from './marks.js';
import { planWordsOf } from './plan-words.js';
import { gitOver } from './test-helpers/git.js';
import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import {
  CRITERION,
  DELIVERY_PLAN,
  deliveryPlanText,
  NOW,
  ontologyFiles,
  shapesFile,
  WORK_PLAN,
} from './test-helpers/samples.js';
import { deliveryPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf } from './test-helpers/tree.js';
import { pageAsRead, pageFromTurtle } from './turtle-page.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

const PROOF = '01900000-0000-7000-8000-000000000004';
const PLANS = '/alpha/.agent/plans/tiers';

/** The sample context, in which a proof says what it shows. */
const context = {
  ...ontologyFiles.context,
  text: ontologyFiles.context.text.replace(
    `"kind":{"@id":"${PLAN}proofKind"`,
    `"shows":"${PLAN}shows","kind":{"@id":"${PLAN}proofKind"`,
  ),
};
const ontology = unwrap(readOntology({ ...ontologyFiles, context }));
const { page: terms } = planWordsOf(ontology);

/** A work plan with these statements of its intent, of its criterion and of what its proof shows. */
const planWith = (prose: string): string => `
@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
:${WORK_PLAN} a p:WorkPlan ;
  p:title "Write the terms" ;
  p:serves :${DELIVERY_PLAN} ;
  p:hasCriterion :${CRITERION} ;
  p:agreedAt "2026-01-01T09:00:00Z"^^xsd:dateTime ;
  p:summary "They are written down." .
:${CRITERION} p:hasProof :${PROOF} .
:${PROOF} p:proofKind p:test .
${prose}
`;

const WHOLE = planWith(String.raw`
:${WORK_PLAN} p:intent "They agree:\n\n- one *list*,\n- after the meeting.\n" .
:${CRITERION} p:text "The terms load. All of them." .
:${PROOF} p:shows "A test is green, and stays so." .
`);

const IN_ENTRIES = planWith(String.raw`
:i3 a p:Entry ; p:entryOf :${WORK_PLAN} ; p:ofField p:intent ; p:place 3 ;
  p:layoutBefore "\n- " ; p:text "after the meeting." ; p:layoutAfter "\n" ;
  p:readAs p:asOrder ; p:tellsWait :wait .
:i1 a p:Entry ; p:entryOf :${WORK_PLAN} ; p:ofField p:intent ; p:place 1 ; p:text "They agree:" .
:i2 a p:Entry ; p:entryOf :${WORK_PLAN} ; p:ofField p:intent ; p:place 2 ;
  p:layoutBefore "\n\n- " ; p:text "one *list*," ; p:orderUndecided true ; p:tellsNoWait :noWait .
:c1 a p:Entry ; p:entryOf :${CRITERION} ; p:ofField p:text ; p:place 1 ; p:text "The terms load." .
:c2 a p:Entry ; p:entryOf :${CRITERION} ; p:ofField p:text ; p:place 2 ;
  p:layoutBefore " " ; p:text "All of them." .
:s1 a p:Entry ; p:entryOf :${PROOF} ; p:ofField p:shows ; p:place 1 ; p:text "A test is green," .
:s2 a p:Entry ; p:entryOf :${PROOF} ; p:ofField p:shows ; p:place 2 ;
  p:layoutBefore " " ; p:text "and stays so." .
:wait a p:ToldWait ; p:firstThing :meeting ; p:thenThing :${WORK_PLAN} ; p:holdsBack p:toStart .
:noWait a p:ToldNoWait ; p:firstThing :${DELIVERY_PLAN} ; p:thenThing :${WORK_PLAN} .
:order a p:ListOrder ; p:orderIn :${WORK_PLAN} ; p:orderOf p:hasCriterion ; p:inOrder false .
`);

const fileOf = (text: string) => ({ path: 'work-plan.ttl', text });

const read = async (text: string) =>
  unwrap(await pageAsRead(fileOf(text), terms, '/alpha/work-plan.ttl'));

/** The marks of a plan, of its parts and of its agreement. */
const marks = async (text: string) => {
  const page = await read(text);
  const files = [
    { repository: 'alpha', path: 'delivery-plan.md', text: deliveryPlanText },
    { repository: 'alpha', path: 'work-plan', text: page?.text ?? '' },
  ];
  return marksOf(unwrap(await loadFrontMatter(files, formsOf(ontology))), ontology.markTerms);
};

/** The shape that is closed over an entry, with the one kind of value that a test breaks. */
const ENTRY_SHAPE = shapesFile(
  'entry.ttl',
  `
rule:entry-whole a sh:NodeShape ;
  sh:targetClass plan:Entry ; sh:closed true ;
  sh:ignoredProperties (
    rdf:type plan:text plan:entryOf plan:ofField plan:place plan:layoutBefore plan:layoutAfter plan:readAs plan:tellsWait
    plan:orderUndecided plan:tellsNoWait
  ) ;
  sh:node [ sh:property
    [ sh:path plan:tellsWait ; sh:class plan:ToldWait ] ,
    [ sh:path plan:tellsNoWait ; sh:class plan:ToldNoWait ] ] ;
  sh:message "an entry has another field" .
`,
);

/** A query that finds each thing of this class. */
const each = (type: string): string => `
PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("it is a ${type}" AS ?message)
WHERE { ?subject a plan:${type} }
`;

const answers = async (text: string, more: Readonly<Record<string, string>> = {}) =>
  runPlansCommand({
    argv: ['--root', `alpha=${PLANS}`],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    ...over({
      ...ontologyTree,
      [`/repo/${ONTOLOGY}/${context.path}`]: context.text,
      [`/repo/${ONTOLOGY}/shapes/${ENTRY_SHAPE.path}`]: ENTRY_SHAPE.text,
      '/alpha/.agent/plans/repositories.json': JSON.stringify({
        read_with: ['alpha'],
      }),
      [`${PLANS}/delivery-plan.ttl`]: deliveryPlanTurtle,
      [`${PLANS}/work-plan.ttl`]: text,
      ...more,
    }),
  });

const PART = '01900000-0000-7000-8000-0000000000b1';
const OTHER_PLAN = '01900000-0000-7000-8000-0000000000b2';

/** Another work plan, with an entry, a wait, one that is none and an order of a list, one of which has the given id. */
const otherPlan = (id: string): string => {
  const named = (one: string): string => (one === id ? id : `other-${one}`);
  return `
@prefix : <${PLAN_BASE}> .
@prefix p: <${PLAN}> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
:${OTHER_PLAN} a p:WorkPlan ;
  p:title "Write the rest" ;
  p:serves :${DELIVERY_PLAN} ;
  p:agreedAt "2026-01-01T09:00:00Z"^^xsd:dateTime ;
  p:summary "It is written down." .
:${named('i1')} a p:Entry ; p:entryOf :${OTHER_PLAN} ; p:ofField p:intent ; p:place 1 ;
  p:text "They differ." ; p:tellsWait :${named('wait')} ;
  p:tellsNoWait :${named('noWait')} .
:${named('wait')} a p:ToldWait ; p:firstThing :meeting ; p:thenThing :${OTHER_PLAN} ; p:holdsBack p:toStart .
:${named('noWait')} a p:ToldNoWait ; p:firstThing :${DELIVERY_PLAN} ; p:thenThing :${OTHER_PLAN} .
:${named('order')} a p:ListOrder ; p:orderIn :${OTHER_PLAN} ; p:orderOf p:hasCriterion ; p:inOrder false .
`;
};

/** What the command prints of a file, one id of which stands in another file too. */
const takenBy = (file: string, id: string, other: string): string =>
  `- alpha/.agent/plans/tiers/${file}: duplicate-id: The id ${id} is taken by alpha/.agent/plans/tiers/${other} as well. [${id}]`;

const over = (files: Readonly<Record<string, string>>) => ({
  fileSystem: { ...treeOf(files), writeFile: async () => undefined },
  runGit: gitOver({ tops: ['/alpha/'], files }),
});

describe('a plan whose prose stands in entries', () => {
  it('has the page of the same plan whole, today and as main held it', async () => {
    const whole = await read(WHOLE);

    expect(whole?.text).toContain('- one *list*,\n- after the meeting.\n');
    expect((await read(IN_ENTRIES))?.text).toBe(whole?.text);
    expect(unwrap(pageFromTurtle(fileOf(IN_ENTRIES), terms, 'work-plan.ttl'))?.text).toBe(
      whole?.text,
    );
  });

  it('has the marks of the same plan whole, those of its criterion and its proof among them', async () => {
    const inEntries = await marks(IN_ENTRIES);

    expect(inEntries).toStrictEqual(await marks(WHOLE));
    expect([...inEntries.keys()]).toStrictEqual(
      expect.arrayContaining([WORK_PLAN, CRITERION, PROOF].map((id) => PLAN_BASE + id)),
    );
  });

  it('gives the answers of the same plan whole', async () => {
    const inEntries = await answers(IN_ENTRIES);

    expect(inEntries).toMatchObject({ exitCode: 0, errors: [] });
    expect(inEntries).toStrictEqual(await answers(WHOLE));
  });

  it.each([
    ['its intent', 'one *list*', 'one *lisp*', WORK_PLAN],
    ['its criterion', 'All of them.', 'All of then.', CRITERION],
    ['its proof', 'stays so.', 'stays do.', PROOF],
  ])('has another mark where one letter of %s is another', async (_, from, to, id) => {
    const before = await marks(IN_ENTRIES);
    const after = await marks(IN_ENTRIES.replace(from, to));

    expect(after.get(PLAN_BASE + id)?.text).not.toBe(before.get(PLAN_BASE + id)?.text);
    expect(after.get(PLAN_BASE + WORK_PLAN)?.agreement).not.toBe(
      before.get(PLAN_BASE + WORK_PLAN)?.agreement,
    );
  });

  it.each([
    ['what an entry is read as', 'p:asOrder', 'p:asStep'],
    ['a wait', 'p:holdsBack p:toStart', 'p:holdsBack p:toLand'],
    [
      'the plan that a thing of a wait is within',
      'p:firstThing :meeting',
      `p:firstThing p:withinPlan ; p:firstWithin :${DELIVERY_PLAN}`,
    ],
    ['an order that nobody has decided', ' ; p:orderUndecided true', ''],
    ['what does not wait', `p:firstThing :${DELIVERY_PLAN}`, 'p:firstThing :meeting'],
    ['the order of a list', 'p:inOrder false', 'p:inOrder true'],
  ])('keeps its marks where %s is another', async (_, from, to) => {
    expect(IN_ENTRIES).toContain(from);
    expect(await marks(IN_ENTRIES.replace(from, to))).toStrictEqual(await marks(IN_ENTRIES));
  });

  it('comes with what is said of its entries, its waits and its lists, and whole with nothing', async () => {
    const { setAside = [] } = (await read(IN_ENTRIES)) ?? {};

    expect(new Set(setAside.map(({ subject }) => subject.value))).toStrictEqual(
      new Set(
        ['i1', 'i2', 'i3', 'c1', 'c2', 's1', 's2', 'wait', 'noWait', 'order'].map(
          (id) => PLAN_BASE + id,
        ),
      ),
    );
    expect(setAside.map(({ object }) => object.value)).toContain(`${PLAN}asOrder`);
    expect((await read(WHOLE))?.setAside).toStrictEqual([]);
  });

  it.each([
    ['a field that is misspelt', 'p:layoutBefore " "', 'p:layoutBefor " "', 'c2'],
    ['a wait that is none', 'p:tellsWait :wait', `p:tellsWait :wait, :${CRITERION}`, 'i3'],
    [
      'a wait where it says that there is none',
      'p:tellsNoWait :noWait',
      'p:tellsNoWait :noWait, :wait',
      'i2',
    ],
  ])('is refused by its file and the id of the entry with %s', async (_, from, to, id) => {
    expect(IN_ENTRIES).toContain(from);
    const { exitCode, output } = await answers(IN_ENTRIES.replace(from, to));

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain(`work-plan.ttl) at ${id}: entry-whole: `);
  });

  it.each([
    ['its wait', 'ToldWait', 'wait'],
    ['what does not wait', 'ToldNoWait', 'noWait'],
  ])('has %s in the graph, where a query for a %s finds it alone', async (_, type, id) => {
    const { output } = await answers(IN_ENTRIES, {
      [`/repo/${ONTOLOGY}/queries/rules/agreed-later.rq`]: each(type),
    });
    const found = output.filter((line) => line.includes(`it is a ${type}`));

    expect(found).toHaveLength(1);
    expect(found[0]).toContain(` at ${id}: `);
  });

  it('is refused by its file where an entry with no address has a field that is misspelt', async () => {
    const text = IN_ENTRIES.replace(':c2 a p:Entry', '[] a p:Entry').replace(
      'p:layoutBefore " "',
      'p:layoutBefor " "',
    );
    const { exitCode, output } = await answers(text);

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('/work-plan.ttl): entry-whole: ');
    expect(output.join('\n')).not.toContain('in no plan');
  });

  it.each([
    ['an entry', 'i1'],
    ['a wait', 'wait'],
    ['what does not wait', 'noWait'],
    ['the order of a list', 'order'],
  ])('is refused where %s has an address that another plan gives one too', async (_, id) => {
    const { exitCode, output } = await answers(IN_ENTRIES, {
      [`${PLANS}/other-plan.ttl`]: otherPlan(id),
    });

    expect(exitCode).toBe(1);
    expect(output).toContain(takenBy('other-plan.ttl', id, 'work-plan.ttl'));
    expect(output).toContain(takenBy('work-plan.ttl', id, 'other-plan.ttl'));
  });

  it.each([
    ['another plan', DELIVERY_PLAN],
    ['a part of another plan', PART],
  ])('is refused where an entry has the address of %s', async (_, id) => {
    const { exitCode, output } = await answers(IN_ENTRIES.replace(':i1 a', `:${id} a`), {
      [`${PLANS}/delivery-plan.ttl`]: `${deliveryPlanTurtle}
:${DELIVERY_PLAN} p:hasCriterion :${PART} . :${PART} p:text "It ends" .`,
    });

    expect(exitCode).toBe(1);
    expect(output).toContain(takenBy('delivery-plan.ttl', id, 'work-plan.ttl'));
    expect(output).toContain(takenBy('work-plan.ttl', id, 'delivery-plan.ttl'));
  });

  it('is refused by its file where a field stands both whole and in entries', async () => {
    const text = `${IN_ENTRIES} :${WORK_PLAN} p:intent "They agree." .`;
    const { exitCode, output } = await answers(text);

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toMatch(
      /^- alpha\/\S*work-plan\.ttl: bad-plan: .*both whole and in entries/mu,
    );
  });
});
