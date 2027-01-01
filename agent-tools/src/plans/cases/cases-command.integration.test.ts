/** Proves when the run of the cases fails, and what it says, over a tree in memory. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from '../command-result.js';
import {
  BAD_PROOF,
  caseFiles,
  CASES,
  ONTOLOGY,
  ontologyTree,
  TWIN,
} from '../test-helpers/ontology-tree.js';
import { treeOf } from '../test-helpers/tree.js';
import { PLAN } from '../vocabulary.js';
import { runCasesCommand } from './cases-command.js';

const files = { ...ontologyTree, ...caseFiles };
const RULES = `/repo/${CASES}/rules/proofs.json`;
const PRINTS = `/repo/${CASES}/prints.json`;

const IN = `/repo/${ONTOLOGY}`;
const QUERY = files[`${IN}/queries/rules/agreed-later.rq`] ?? '';
const PROOFS = `${IN}/shapes/parts/proofs.ttl`;
/** The rule about proofs, asking for a review in place of refusing. */
const ASKING = (files[PROOFS] ?? '').replace('sh:message', 'sh:severity sh:Warning ; sh:message');

const run = async (
  changed: Readonly<Record<string, string>>,
  ...argv: readonly string[]
): Promise<CommandResult> =>
  runCasesCommand({ argv, cwd: '/repo', fileSystem: treeOf({ ...files, ...changed }) });

/** The file of cases with one rule in it. */
const casesOf = (
  rule: string,
  refused: unknown,
  twins: unknown = TWIN,
): Readonly<Record<string, string>> => ({
  [RULES]: JSON.stringify({ cases: [{ rule, refused: [refused], twins: [twins] }] }),
});

describe('the run of the cases', () => {
  it('ends with 0 where a rule refuses its case and nothing refuses the twin', async () => {
    expect(await run(casesOf('proof-kind', BAD_PROOF), '--rule', 'proof-kind')).toStrictEqual({
      exitCode: 0,
      output: ['cases: OK (1 rules, 3 sets of plans).', 'themes: OK (1 as on the page).'],
      errors: [],
    });
  });

  it('ends with 0 where a rule asks for a review of its case, as the case says', async () => {
    const asked = casesOf('proof-kind', { asksAt: BAD_PROOF.at, changes: BAD_PROOF.changes });

    expect(await run({ [PROOFS]: ASKING, ...asked }, '--rule', 'proof-kind')).toMatchObject({
      exitCode: 0,
      errors: [],
    });
  });

  it('lets a rule compare the plans with those that main held', async () => {
    const asked = `PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ("it had another title" AS ?message)
WHERE { ?subject plan:title ?is . GRAPH plan:onMain { ?subject plan:title ?was } FILTER(?is != ?was) }`;
    const retitled = { in: 'alpha/work-plan.md', from: 'title: Write', to: 'title: Read' };
    const { errors } = await run({
      '/repo/.agent/ontologies/planning/queries/rules/title-changed.rq': asked,
      ...casesOf(
        'title-changed',
        { at: ['alpha/work-plan.md'], changes: [{ mainHeldThis: true }, retitled] },
        [retitled, { mainHeldThis: true }],
      ),
    });

    expect(errors.filter((line) => line.startsWith('title-changed, '))).toStrictEqual([]);
  });

  it('names each rule, and each fault of the loader, that has no case', async () => {
    const { exitCode, errors } = await run(casesOf('proof-kind', BAD_PROOF));

    expect(exitCode).toBe(1);
    expect(errors).toContain('agreed-later has no case');
    expect(errors).toContain('no-front-matter has no case');
    expect(errors).not.toContain('proof-kind has no case');
  });

  it('cannot be made where a case names a block that its file does not have', async () => {
    const refused = { at: ['alpha/work-plan.md'], changes: [{ do: 'a step' }] };

    expect(await run(casesOf('proof-kind', refused))).toStrictEqual({
      exitCode: 2,
      output: [],
      errors: [
        expect.stringContaining(
          'proofs.json: a case names "steps: a step", and there is no such block.',
        ),
      ],
    });
  });

  it('runs the cases of one family alone', async () => {
    expect(await run({}, '--family', 'proofs')).toStrictEqual({
      exitCode: 0,
      output: ['cases: OK (1 rules, 3 sets of plans).', 'themes: OK (1 as on the page).'],
      errors: [],
    });
  });

  it('names each rule of a chosen family that has no case, and no rule of another', async () => {
    const { exitCode, errors } = await run({}, '--family', 'proofs', '--family', 'agreed');

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual(['agreed-later has no case']);
  });

  it.each<[string, readonly string[], string]>([
    ['a rule that there is not', ['--rule', 'proof-kinds'], 'proof-kinds has no case'],
    ['a family that there is not', ['--family', 'proof'], 'proof is no family of rules'],
  ])('ends with 1 where it is asked for %s', async (_, argv, line) => {
    const { exitCode, errors } = await run({}, ...argv);

    expect(exitCode).toBe(1);
    expect(errors).toStrictEqual([line]);
  });

  it.each<[string, readonly string[]]>([
    ['all are run', []],
    ['the rule is chosen', ['--rule', 'proof-kind']],
    ['its own family is chosen', ['--family', 'proofs']],
    ['the family of the file is chosen', ['--family', 'agreed']],
  ])('names a rule whose cases are in the file of another family, where %s', async (_, argv) => {
    const cases = caseFiles[RULES] ?? '';
    const { exitCode, errors } = await run(
      { [RULES]: '{"cases":[]}', [`/repo/${CASES}/rules/agreed.json`]: cases },
      ...argv,
    );

    expect(exitCode).toBe(1);
    expect(errors).toContain('proof-kind has its cases in agreed.json, and its family is proofs');
  });

  it.each<[string, Readonly<Record<string, string>>, string]>([
    [
      'a case that its rule lets pass',
      casesOf('proof-kind', { ...BAD_PROOF, changes: TWIN }),
      'proof-kind, refused 1, is not refused by proof-kind at alpha/work-plan.md',
    ],
    [
      'a case that cannot be laid',
      casesOf('proof-kind', {
        ...BAD_PROOF,
        changes: [{ in: 'alpha/work-plan.md', from: 'nowhere', to: 'b' }],
      }),
      'proof-kind, refused 1, cannot be run: alpha/work-plan.md has "nowhere" 0 times, and not once',
    ],
    [
      'a case that is refused elsewhere',
      casesOf('proof-kind', { ...BAD_PROOF, at: ['alpha/delivery-plan.md'] }),
      'proof-kind, refused 1, is not refused by proof-kind at alpha/delivery-plan.md',
    ],
    [
      'a case that another rule refuses too',
      casesOf('proof-kind', {
        ...BAD_PROOF,
        changes: [
          ...BAD_PROOF.changes,
          { in: 'alpha/work-plan.md', from: '2026-01-01', to: '2026-02-01' },
        ],
      }),
      'proof-kind, refused 1, is refused by agreed-later at alpha/work-plan.md',
    ],
    [
      'a message that is not word for word',
      casesOf('proof-kind', { ...BAD_PROOF, says: { 'alpha/work-plan.md': 'It is wrong.' } }),
      'proof-kind, refused 1, is told by proof-kind at alpha/work-plan.md: the kind of a proof is test',
    ],
    [
      'a twin that is refused',
      casesOf('proof-kind', BAD_PROOF, BAD_PROOF.changes),
      'proof-kind, twin 1, is refused by proof-kind at alpha/work-plan.md',
    ],
    [
      'a rule that refuses where its case has it ask for a review',
      casesOf('proof-kind', { asksAt: BAD_PROOF.at, changes: BAD_PROOF.changes }),
      'proof-kind, refused 1, is refused by proof-kind at alpha/work-plan.md',
    ],
    [
      'a rule that asks for a review where its case has it refuse',
      { [PROOFS]: ASKING, ...casesOf('proof-kind', BAD_PROOF) },
      'proof-kind, refused 1, is asked for a review by proof-kind at alpha/work-plan.md',
    ],
    [
      'a twin for which a review is asked',
      {
        [PROOFS]: ASKING,
        ...casesOf(
          'proof-kind',
          { asksAt: BAD_PROOF.at, changes: BAD_PROOF.changes },
          BAD_PROOF.changes,
        ),
      },
      'proof-kind, twin 1, is asked for a review by proof-kind at alpha/work-plan.md',
    ],
    [
      'a twin that another rule refuses, where the case names another place',
      casesOf('proof-kind', BAD_PROOF, {
        changes: [{ in: 'alpha/work-plan.md', from: '2026-01-01', to: '2026-02-01' }],
        also: ['agreed-later at alpha/delivery-plan.md'],
      }),
      'proof-kind, twin 1, is refused by agreed-later at alpha/work-plan.md',
    ],
    [
      'cases of a rule that there is not',
      casesOf('proof-kinds', BAD_PROOF),
      'proof-kinds is no rule, or has its cases in two places',
    ],
    [
      'a print that is not word for word',
      {
        [PRINTS]: JSON.stringify({
          prints: [
            { says: 'two are live', changes: [], sections: { inProgress: ['In progress (2)'] } },
          ],
        }),
      },
      String.raw`The print in which two are live has in inProgress: In progress (1)\n- The terms (alpha/delivery-plan.md): 1 open, 0 done, 0 stopped`,
    ],
  ])('ends with 1 for %s', async (_, changed, line) => {
    const { exitCode, errors } = await run(changed);

    expect(exitCode).toBe(1);
    expect(errors).toContain(line);
  });

  it.each<[string, Readonly<Record<string, string>>, string]>([
    ['a file of cases that is not in the form', { [RULES]: '{"cases":[{}]}' }, 'bad-case: '],
    [
      'a case that says no place',
      casesOf('proof-kind', { changes: BAD_PROOF.changes }),
      'bad-case: ',
    ],
    ['a file of cases that is no JSON', { [RULES]: '{' }, 'bad-case: '],
    [
      'a rule that is no Turtle',
      { [`/repo/.agent/ontologies/planning/shapes/bad.ttl`]: 'a' },
      'bad-turtle: ',
    ],
    [
      'two rules of one name in two folders',
      { [`${IN}/queries/rules/more/agreed-later.rq`]: QUERY },
      'name-twice: ',
    ],
    [
      'a query with the name of a shape',
      { [`${IN}/queries/rules/proof-kind.rq`]: QUERY },
      'name-twice: ',
    ],
  ])('ends with 2 for %s', async (_, changed, said) => {
    const { exitCode, errors } = await run(changed);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain(said);
  });

  it('ends with 1 where the themes are not those of the page', async () => {
    const { exitCode } = await run(
      { '/repo/.agent/plans/impact-areas.md': '| A | B |\n| --- | --- |\n| `mud` | Wet |\n' },
      '--rule',
      'proof-kind',
    );

    expect(exitCode).toBe(1);
  });

  it('says how it is used, also for a flag that it does not know', async () => {
    expect(await run({}, '--help')).toMatchObject({ exitCode: 0 });
    expect((await run({}, '--bogus')).errors.join('\n')).toMatch(/Usage: /u);
  });
});
