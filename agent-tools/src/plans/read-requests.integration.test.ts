/** Proves, from source and over a tree in memory, how a register of requests is read, and what is told of it. */

import { describe, expect, it } from 'vitest';

import type { CommandResult } from './command-result.js';
import { runPlansCommand } from './command.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyTree } from './test-helpers/ontology-tree.js';
import { NOW, WORK_PLAN } from './test-helpers/samples.js';
import { deliveryPlanTurtle, workPlanTurtle } from './test-helpers/turtle-samples.js';
import { treeOf, withNoDrive } from './test-helpers/tree.js';
import { PLAN } from './vocabulary.js';

type Tree = Readonly<Record<string, string>>;

const REGISTER = 'asked/requests.json';
const NO_REGISTER = { read_with: ['alpha'] };
const LISTS = { ...NO_REGISTER, register_of_requests: REGISTER };
const id = (end: number): string => `01900000-0000-7000-8000-0000000001${String(end)}`;
const wording = (end: number, words: string): object => ({
  id: id(end),
  message: 'a message',
  at: '2026-01-01T09:00:00Z',
  words,
});

const byName = { id: id(10), wordings: [wording(11, 'By name.')], state: 'open' };
const byNumber = {
  id: id(20),
  wordings: [wording(21, 'By number.'), wording(22, 'By a "number"\n---\n# of its own.')],
  state: 'replaced',
  replacedBy: id(10),
};
const always = { id: id(30), wordings: [wording(31, 'Be kind.')], state: 'holds for all work' };
const met = {
  id: id(40),
  wordings: [wording(41, 'A sign.')],
  state: 'settled',
  shownBy: 'It is up',
};

/** A rule that refuses each wording, to show what a rule can see. */
const WORDS_ASKED = `
PREFIX plan: <${PLAN}>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ?message
WHERE {
  ?subject a plan:Request ; plan:standing ?standing ; plan:readFrom ?from ;
    plan:hasWording ?wording .
  ?wording plan:text ?text ; plan:saidAt|plan:saidOn ?at .
  ?standing rdfs:label ?label .
  OPTIONAL { ?subject plan:replacedBy/plan:hasWording/plan:text ?later }
  BIND(CONCAT(?from, ", ", STR(?label), ", ", STR(?at), IF(EXISTS { ?wording plan:saidOn ?at }, " (a day alone)", ""), ", ", ?text, " ", COALESCE(?later, "")) AS ?message)
}
`;

/** A rule that refuses each register that was read. */
const REGISTERS_ASKED = `
PREFIX plan: <${PLAN}>
PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:Violation AS ?severity) ?message
WHERE { ?subject plan:readsRequestsOf ?message }
`;

/** Run over `alpha`, whose register has this text, or is not there. */
async function runWith(
  register: string | undefined,
  { lists = LISTS, more = {}, argv = [] }: { lists?: object; more?: Tree; argv?: string[] } = {},
): Promise<CommandResult> {
  const files = {
    ...ontologyTree,
    '/alpha/.agent/plans/tiers/delivery-plan.ttl': deliveryPlanTurtle,
    '/alpha/.agent/plans/tiers/work-plan.ttl': workPlanTurtle(),
    '/alpha/.agent/plans/repositories.json': JSON.stringify(lists),
    ...(register !== undefined && { [`/alpha/${REGISTER}`]: register }),
    ...more,
  };
  const result = await runPlansCommand({
    argv: ['--root', 'alpha=/alpha/.agent/plans/tiers', ...argv],
    cwd: '/repo',
    mint: { now: Date.parse(NOW), digits: (count) => '0'.repeat(count) },
    fileSystem: { ...treeOf(files), writeFile: async () => undefined },
    runGit: gitOver({ tops: ['/alpha/', '/beta/'], files }),
  });
  return { ...result, errors: result.errors.map(withNoDrive) };
}

const registerOf = (...requirements: readonly object[]): string =>
  JSON.stringify({ stretches: [], requirements, nothingToCarry: [] });

const askedAt = (end: number): string =>
  `- alpha/${REGISTER}, request ${id(end)}: words-asked: alpha`;

describe('the register of requests', () => {
  it('reaches the rules, with each wording, its time, its standing and what replaced it', async () => {
    const { output } = await runWith(registerOf(byName, byNumber, always, met), {
      more: { '/repo/.agent/ontologies/planning/queries/rules/words-asked.rq': WORDS_ASKED },
    });
    expect(output.filter((line) => line.includes('words-asked'))).toStrictEqual([
      `${askedAt(10)}, open, 2026-01-01T09:00:00Z, By name. `,
      String.raw`${askedAt(20)}, settled, 2026-01-01T09:00:00Z, By a "number"\n---\n# of its own. By name.`,
      `${askedAt(20)}, settled, 2026-01-01T09:00:00Z, By number. By name.`,
      `${askedAt(30)}, holds for all work, 2026-01-01T09:00:00Z, Be kind. `,
      `${askedAt(40)}, settled, 2026-01-01T09:00:00Z, A sign. `,
    ]);
  });

  it('gives a wording with a day alone as that day, with no time made up', async () => {
    const onDay = { ...wording(11, 'By name.'), at: '2026-01-01' };
    const { output } = await runWith(
      registerOf({ ...byName, wordings: [onDay, wording(12, 'By its name.')] }),
      { more: { '/repo/.agent/ontologies/planning/queries/rules/words-asked.rq': WORDS_ASKED } },
    );
    expect(output.filter((line) => line.includes('words-asked'))).toStrictEqual([
      `${askedAt(10)}, open, 2026-01-01 (a day alone), By name. `,
      `${askedAt(10)}, open, 2026-01-01T09:00:00Z, By its name. `,
    ]);
  });

  it.each([
    ['named, also where no request stands in it', LISTS, ['- all plans: registers-asked: alpha']],
    ['not named', NO_REGISTER, []],
  ])('is said to have been read where it is %s', async (_, lists, said) => {
    const { output } = await runWith(registerOf(), {
      lists,
      more: {
        '/repo/.agent/ontologies/planning/queries/rules/registers-asked.rq': REGISTERS_ASKED,
      },
    });

    expect(output.filter((line) => line.includes('registers-asked'))).toStrictEqual(said);
  });

  it('is told by its file, and by how many of the open requests are named by no plan that was read', async () => {
    const { exitCode, output } = await runWith(registerOf(byName, byNumber, always, met));

    expect(exitCode).toBe(0);
    expect(output).toContain(`alpha: the requests are read from ${REGISTER}`);
    expect(output.join('\n')).toContain(
      [
        'Requests (4)',
        '- alpha: of the 1 open, 1 is named by no plan that was read, or only by plans that were stopped or retired. Of the others, 1 holds for all work and 2 are settled',
        '',
        'In progress',
      ].join('\n'),
    );
  });

  it('is counted also where a plan breaks a rule', async () => {
    const { exitCode, output } = await runWith(registerOf(byName), {
      more: { '/alpha/.agent/plans/tiers/work-plan.ttl': workPlanTurtle({ proofKind: 'reading' }) },
    });

    expect(exitCode).toBe(1);
    expect(output.slice(output.indexOf('Errors (1)') + 2)).toStrictEqual([
      '',
      'To review (0)',
      'none',
      '',
      'Requests (1)',
      '- alpha: of the 1 open, 1 is named by no plan that was read, or only by plans that were stopped or retired. Of the others, 0 hold for all work and 0 are settled',
      '',
      'Goals that no delivery plan advances yet (0)',
      'none',
      'A goal may be on this list, or missing from it, because of a plan with an error.',
      '',
      'Goes ahead without an agreement of its own (0)',
      'none',
      'A plan with an error may be missing from this list, or be on it although it is refused.',
    ]);
  });

  it.each([
    [
      'names those of one time and not of another',
      [
        { source: 'letters', from: '2026-01-01', to: '2026-01-03', goneThrough: true },
        { source: 'visits', from: '2026-01-01', to: '2026-01-02T09:00:00Z', goneThrough: false },
      ],
      'Nobody has gone through all of these messages, so a request in them may be missing:\n- visits, from 2026-01-01 to 2026-01-02T09:00:00Z',
    ],
    [
      'names those of every time',
      [{ source: 'letters', from: '2026-01-01', goneThrough: true }],
      'It names no messages that nobody has gone through.',
    ],
    ['names none', undefined, 'It does not say which messages have been gone through.'],
  ])('says which messages were not gone through, where it %s', async (_, stretches, said) => {
    const register = JSON.stringify({ stretches, requirements: [byName] });

    const { exitCode, output } = await runWith(register, { argv: ['--requests'] });

    expect(exitCode).toBe(0);
    expect(output.join('\n')).toContain(
      `Every request (1)\nThe register of alpha holds 1. ${said}\n\nOpen, `,
    );
  });

  it.each([
    ['is counted', [], '\n\nIn progress', 'test'],
    ['is listed', ['--requests'], '\n\nIn progress', 'test'],
    ['is counted under errors', [], '\n\nGoals that no delivery plan advances yet (0)', 'reading'],
  ])('names the folder that is passed over, where it %s', async (_, argv, next, proofKind) => {
    const naming = `title: Lend one tool\nrequests:\n  - id: ${id(50)}\n    request: ${id(10)}\n`;

    const { output } = await runWith(registerOf(byName), {
      more: {
        '/alpha/.agent/plans/tiers/work-plan.ttl': workPlanTurtle({ proofKind }),
        '/alpha/records/non-compliant-plans/a.md': `---\ntype: WorkPlan\n${naming}---\n`,
      },
      argv,
    });

    const said = output.join('\n');
    expect(said).toContain(
      '- alpha: of the 1 open, 1 is named by no plan that was read, or only by plans that were stopped or retired. Of the others, 0 hold for all work and 0 are settled\nFolders of plans not read here: alpha/records/non-compliant-plans/',
    );
    expect(said).toContain(
      `Folders of plans not read here: alpha/records/non-compliant-plans/${next}`,
    );
  });

  it('is not spoken of where the lists name none', async () => {
    const { exitCode, output } = await runWith(undefined, { lists: NO_REGISTER });

    expect(exitCode).toBe(0);
    expect(output.join('\n')).not.toMatch(/request/iu);
  });

  it.each<[string, string | undefined, RegExp]>([
    [
      'is not there',
      undefined,
      /^no-register: alpha\/asked\/requests\.json is not there.* \(\/alpha\/asked\/requests\.json\)\. Mend/u,
    ],
    ['is no JSON', '{', /^bad-register: alpha\/asked\/requests\.json/u],
    ['has no list of requests', '{}', /requirements/u],
    ['has an id of another form', registerOf({ ...byName, id: '12' }), /a UUIDv7/u],
    [
      'has an id in capitals',
      registerOf({ ...byName, id: '01900000-0000-7000-8000-00000000AB10' }),
      /a UUIDv7/u,
    ],
    [
      'has a wording with an id of another form',
      registerOf({ ...byName, wordings: [{ ...wording(11, 'By name.'), id: 'w1' }] }),
      /a UUIDv7/u,
    ],
    ['has a request with no wording', registerOf({ ...byName, wordings: [] }), /wordings/u],
    ...[
      ['a time with no zone', '2026-01-01T09:00:00'],
      ['a day that there is not', '2026-02-30'],
      ['a month alone', '2026-01'],
    ].map(([what = '', at = '']): [string, string, RegExp] => [
      `has words with ${what}`,
      registerOf({ ...byName, wordings: [{ ...wording(11, 'By name.'), at }] }),
      /the whole time of the words.*or the day alone/u,
    ]),
    ['has a state that is not known', registerOf({ ...byName, state: 'met' }), /state/u],
    ['has one id twice', registerOf(byName, byName), new RegExp(`${id(10)} twice`, 'u')],
    [
      'has a request that nothing is said to have replaced',
      registerOf(byName, { ...byNumber, replacedBy: undefined }),
      new RegExp(`${id(20)}.*replacedBy`, 'u'),
    ],
    [
      'has an open request that was replaced',
      registerOf(byName, { ...byNumber, state: 'open' }),
      new RegExp(`${id(20)}.*replacedBy`, 'u'),
    ],
    [
      'names a later request that is not there',
      registerOf(byNumber),
      new RegExp(`${id(20)}.*${id(10)}.*not in the register`, 'u'),
    ],
  ])('is refused where it %s', async (_, register, said) => {
    const { exitCode, output, errors } = await runWith(register);

    expect({ exitCode, output }).toStrictEqual({ exitCode: 2, output: [] });
    expect(errors.join('\n')).toMatch(/^(?:no|bad)-register: alpha\/asked\/requests\.json/u);
    expect(errors.join('\n')).toMatch(said);
  });

  it('may not have the id of a plan', async () => {
    const { exitCode, output } = await runWith(registerOf({ ...byName, id: WORK_PLAN }));

    expect(exitCode).toBe(1);
    expect(output.join('\n')).toContain('duplicate-id');
  });

  it.each(['/asked/requests.json', '../asked/requests.json', 'asked/', ''])(
    'has a path from the top of the repository, and not %j',
    async (register_of_requests) => {
      const { exitCode, errors } = await runWith(registerOf(byName), {
        lists: { ...LISTS, register_of_requests },
      });

      expect(exitCode).toBe(2);
      expect(errors.join('\n')).toMatch(/^bad-lists: .*register_of_requests/su);
    },
  );
});

describe('the list of every request, where a repository names no register', () => {
  it('says that no register was read, and not that nothing was asked', async () => {
    const { exitCode, output } = await runWith(undefined, {
      lists: NO_REGISTER,
      argv: ['--requests'],
    });

    expect(exitCode).toBe(0);
    expect(output.join('\n')).toContain(
      '\nEvery request\nNo register of requests was read: no `repositories.json` that was read names one in `register_of_requests`.\n\nIn progress',
    );
  });

  it('names each repository without one, beside the register that was read', async () => {
    const { errors, output } = await runWith(registerOf(byName), {
      lists: { ...LISTS, read_with: ['alpha', 'beta'] },
      more: {
        '/beta/.agent/plans/tiers/delivery-plan.ttl': deliveryPlanTurtle.replaceAll(
          '-8000-',
          '-9000-',
        ),
        '/beta/.agent/plans/tiers/work-plan.ttl': workPlanTurtle().replaceAll('-8000-', '-9000-'),
        '/beta/.agent/plans/repositories.json': JSON.stringify({
          ...NO_REGISTER,
          read_with: ['alpha', 'beta'],
        }),
      },
      argv: ['--root', 'beta=/beta/.agent/plans/tiers', '--requests'],
    });

    expect(errors).toStrictEqual([]);
    expect(output.join('\n')).toContain(
      'beta names no register of requests, so what was asked there is not in this list.\n\nOpen, and no plan that was read names it, or only plans that were stopped or retired. A plan may still do it without saying so (1)',
    );
    expect(output.join('\n')).not.toContain('alpha names no register');
  });
});
