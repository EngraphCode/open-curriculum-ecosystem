/** Proves that each file in a folder of records is read as what it is, or refused. */

import { describe, expect, it } from 'vitest';

import { ONTOLOGY, ontologyTree } from './test-helpers/ontology-tree.js';
import { registerFiles } from './test-helpers/register.js';
import { plans, runPlans, type Tree } from './test-helpers/run-plans.js';
import { shapesFile } from './test-helpers/samples.js';
import { PLAN_PREFIXES, workPlanTurtle } from './test-helpers/turtle-samples.js';
import { withNoDrive } from './test-helpers/tree.js';

const HOURS = '01900000-0000-7000-8000-000000000009';
const LEAFLET = '01900000-0000-7000-8000-00000000000a';
const OPENING = '01900000-0000-7000-8000-00000000000b';

/** A rule that tells the title of each thing in use that was read. */
const TELLS_EACH = shapesFile(
  'things.ttl',
  `rule:thing-read a sh:PropertyShape ; sh:targetClass plan:ThingInUse ;
    sh:path plan:title ; sh:maxCount 0 ; sh:message "it was read" .`,
);

const PAGE = `---\nid: ${HOURS}\ntype: ThingInUse\ntitle: The hours\n---\n\n# The hours\n`;
const thing = (id: string, title: string): string => `:${id} a p:ThingInUse ; p:title "${title}" .`;
const TURTLE = `${PLAN_PREFIXES}${thing(HOURS, 'The hours')}\n`;

/** Check two right plans and a folder of records that holds these files too, by their paths from the top. */
async function run(files: Tree): Promise<{ readonly exitCode: number; readonly told: string }> {
  const { exitCode, output, errors } = await runPlans(
    {
      ...ontologyTree,
      ...plans,
      [`/repo/${ONTOLOGY}/shapes/things.ttl`]: TELLS_EACH.text,
      '/records/.DS_Store': '',
      ...files,
    },
    '--root',
    'alpha=/plans',
    '--records',
    'alpha=/records',
  );
  return { exitCode, told: withNoDrive([...output, ...errors].join('\n')) };
}

describe('a folder of records', () => {
  it.each([
    ['a page', 'hours.md', PAGE],
    ['a page with another ending', 'deep/hours.markdown', PAGE],
    ['a page with a line across it', 'hours.md', `${PAGE}\n---\n\nFrom nine.\n`],
    ['Turtle', 'hours.ttl', TURTLE],
    ['Turtle at any depth, in capitals', 'deep/HOURS.TTL', TURTLE],
  ])('gives the rules a record that is %s', async (_, file, text) => {
    const { told } = await run({ [`/records/${file}`]: text });

    expect(told).toContain('Errors (1)');
    expect(told).toContain(`- The hours (alpha/records/${file}): thing-read: it was read`);
  });

  const NO_RECORD = 'stray-file: /records/';
  it.each([
    ['a page with no type', 'hours.md', '# The hours\n', NO_RECORD],
    ['a page of another type', 'hours.md', PAGE.replace('ThingInUse', 'Thing'), NO_RECORD],
    ['a page of words about the records', 'README.md', '# Our records\n', NO_RECORD],
    ['a file with another ending', 'hours.txt', PAGE, NO_RECORD],
    ['Turtle that holds no record', 'hours.ttl', '<https://a.example/b> a <c:d> .', NO_RECORD],
    ['a file that is no Turtle', 'hours.ttl', 'a b', 'bad-turtle: '],
    [
      'a page with a second record further down',
      'hours.md',
      `${PAGE}\n${PAGE.replace(HOURS, LEAFLET).replace('ThingInUse', 'DecisionRecord')}`,
      'bad-record: /records/hours.md: It holds another record further down. ',
    ],
    [
      'two records in one file',
      'hours.ttl',
      `${TURTLE}${thing(LEAFLET, 'The leaflet')}`,
      'bad-record: /records/hours.ttl: It holds 2 records. ',
    ],
    [
      'a record with something beside it',
      'hours.ttl',
      `${TURTLE}:${LEAFLET} p:title "The leaflet" .`,
      'bad-record: /records/hours.ttl: ',
    ],
    [
      'a record with an entry, which the rules would not be given',
      'hours.ttl',
      `${TURTLE}:${LEAFLET} a p:Entry ; p:entryOf :${HOURS} ; p:ofField p:summary ; p:place 1 ; p:text "From nine." .`,
      'bad-record: /records/hours.ttl: A record has each field in one text',
    ],
  ])('refuses %s, and goes on with the others', async (_, file, text, why) => {
    const { exitCode, told } = await run({
      [`/records/${file}`]: text,
      '/records/opening.md': PAGE.replace(HOURS, OPENING).replace('The hours', 'The opening'),
    });

    expect(exitCode).toBe(1);
    expect(told).toContain(`- alpha/records/${file}: ${why}`);
    expect(told).toContain('(alpha/records/opening.md): thing-read: it was read');
  });

  it('passes over what the run reads as something else, and the folder of old pages', async () => {
    const other = workPlanTurtle().replaceAll(/0000000000(0[234])/gu, '0000000001$1');
    const { exitCode, told } = await run({
      ...registerFiles,
      '/records/asked.json': registerFiles['/asked/requests.json'],
      '/.agent/plans/repositories.json': registerFiles['/.agent/plans/repositories.json'].replace(
        'asked/requests.json',
        'records/asked.json',
      ),
      '/records/plan.ttl': other,
      '/records/non-compliant-plans/old.md': '# An old plan\n',
      '/records/non-compliant-plans/old.txt': '',
    });

    expect({ exitCode, told }).toMatchObject({ exitCode: 0 });
    expect(told).toContain('Errors (0)');
  });

  it('tells a plan that is a page there once, as a plan', async () => {
    const { told } = await run({ '/records/old.md': '---\ntype: WorkPlan\n---\n' });

    expect(told).toContain('Errors (at least 1)');
    expect(told).toContain('- alpha/records/old.md: plan-not-turtle: ');
  });
});
