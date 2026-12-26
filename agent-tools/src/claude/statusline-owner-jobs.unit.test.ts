/**
 * Proves the source, in process: from the text of `owner-jobs.md`, the setting and
 * the time to the bell as it is painted, with the reading of the disk injected.
 */
import { describe, expect, it } from 'vitest';

import { type RepositoryProbe } from '../hook-policy/repository-probe.js';
import { posixPath } from '../hook-policy/test-helpers/posix-path.js';
import { gatherOwnerJobs } from './statusline-owner-jobs-io.js';
import { formatOwnerAttention } from './statusline-owner-jobs.js';

const NOW = new Date('2026-03-04T12:00:00.900Z');
const YOUNG = '2026-03-04T11:59:00Z';
const ONE_HOUR = '2026-03-04T11:00:00Z';
const PAST_ONE_HOUR = '2026-03-04T10:59:59Z';
const TWO_HOURS = '2026-03-04T10:00:00Z';
const TO_COME = '2026-03-04T12:00:01Z';

const LINK = 'https://example.com/list#what-waits';
const HEAD = `<!-- Written by a program. Do not edit: the next run writes it again. -->\n\nlink: ${LINK}\n`;

/** The file after at least one fetch that worked, and the file before any has. */
const counted = (checked: string, tried: string, waiting: number | string): string =>
  `${HEAD}checked: ${checked}\ntried: ${tried}\nwaiting: ${String(waiting)}\n`;
const neverCounted = (tried: string): string => `${HEAD}tried: ${tried}\n`;

const PRIMARY = '/srv/primary';
const LANE = '/srv/lane';
const OTHER = '/srv/other';
const PATH_IN_CHECKOUT = '.agent/state/collaboration/owner-jobs.md';

/** A computer with a primary checkout, a linked worktree of it, and another repository. */
const computerWith = (files: Readonly<Record<string, string>>): RepositoryProbe => {
  const texts = new Map([
    [`${LANE}/.git`, `gitdir: ${PRIMARY}/.git/worktrees/lane\n`],
    [`${PRIMARY}/.git/worktrees/lane/commondir`, '../..\n'],
    ...Object.entries(files),
  ]);
  const gitEntries = new Map([
    [PRIMARY, 'directory' as const],
    [OTHER, 'directory' as const],
    [LANE, 'file' as const],
  ]);
  return {
    gitEntry: (directory) => gitEntries.get(posixPath(directory)) ?? 'absent',
    readText: (filePath) => {
      const text = texts.get(posixPath(filePath));
      return text === undefined ? { kind: 'absent' } : { kind: 'text', text };
    },
    entryExists: (filePath) => texts.has(posixPath(filePath)),
    realPath: (filePath) => filePath,
    sharedFile: () => false,
    identity: (directory) => directory,
    searchableDirectory: () => true,
  };
};

const computerWhereFileSays = (text: string): RepositoryProbe =>
  computerWith({ [`${PRIMARY}/${PATH_IN_CHECKOUT}`]: text });

/** The bell as painted, for a session that was started in the linked worktree. */
const bellOf = (text: string, setting: string | undefined = 'true'): string | undefined =>
  formatOwnerAttention(gatherOwnerJobs(setting, LANE, NOW, computerWhereFileSays(text)));

const linked = (painted: string): string => `\x1b]8;;${LINK}\x1b\\${painted}\x1b]8;;\x1b\\`;
const MARK = '\x1b[0;33m\u{1F514}?\x1b[0m';

const IN_FORM: readonly (readonly [string, string, string | undefined])[] = [
  [
    'the number, when it was checked lately',
    counted(YOUNG, YOUNG, 3),
    linked('\x1b[0;33m\x1b[1m\u{1F514}3\x1b[0m'),
  ],
  [
    'the number, when it was checked exactly one hour ago',
    counted(ONE_HOUR, ONE_HOUR, 3),
    linked('\x1b[0;33m\x1b[1m\u{1F514}3\x1b[0m'),
  ],
  ['nothing, when nothing waits', counted(YOUNG, YOUNG, 0), undefined],
  [
    'the last number with its age, one second past the hour',
    counted(PAST_ONE_HOUR, PAST_ONE_HOUR, 3),
    linked('\x1b[2m\u{1F514}3 (1h)\x1b[0m'),
  ],
  [
    'the last number with its age, at zero too',
    counted(TWO_HOURS, TWO_HOURS, 0),
    linked('\x1b[2m\u{1F514}0 (2h)\x1b[0m'),
  ],
  [
    'the mark, when the last tries failed for more than an hour',
    counted(PAST_ONE_HOUR, ONE_HOUR, 3),
    linked(MARK),
  ],
  ['the mark, when no try has ever worked', neverCounted(YOUNG), linked(MARK)],
  ['the mark, when no try ever worked and the last is old', neverCounted(TWO_HOURS), linked(MARK)],
  ['the mark, when the check is still to come', counted(TO_COME, YOUNG, 3), linked(MARK)],
  ['the mark, when the try is still to come', counted(YOUNG, TO_COME, 3), linked(MARK)],
  ['the mark, when the only try is still to come', neverCounted(TO_COME), linked(MARK)],
];

const GOOD = counted(YOUNG, YOUNG, 3);

const OUT_OF_FORM: readonly (readonly [string, string])[] = [
  ['is empty', ''],
  ['is in another form', '# Jobs\n\n## One\n- state: open\n'],
  ['has no first line', GOOD.slice(GOOD.indexOf('link:'))],
  ['has no link', GOOD.replace(`link: ${LINK}\n`, '')],
  ['has no check', GOOD.replace(`checked: ${YOUNG}\n`, '')],
  ['has no try', GOOD.replace(`tried: ${YOUNG}\n`, '')],
  ['has no number', GOOD.replace('waiting: 3\n', '')],
  ['has a link that is not https', GOOD.replace('https:', 'http:')],
  ['has a link with an escape', GOOD.replace(LINK, `${LINK}\x1b]8;;evil\x07`)],
  ['has a link with a bell character', GOOD.replace(LINK, `${LINK}\x07`)],
  ['has a link with a one-byte escape', GOOD.replace(LINK, `${LINK}\u{9c}`)],
  ['has a check that is no time', counted('lately', YOUNG, 3)],
  ['has a check on a day that is not there', counted('2026-02-30T11:59:00Z', YOUNG, 3)],
  ['has a try that is not in UTC', counted(YOUNG, '2026-03-04T11:59:00+01:00', 3)],
  ['has a time with milliseconds', counted('2026-03-04T11:59:00.000Z', YOUNG, 3)],
  ['has a number below zero', counted(YOUNG, YOUNG, -1)],
  ['has a number that is no whole one', counted(YOUNG, YOUNG, '1.5')],
  ['has a number that is a word', counted(YOUNG, YOUNG, 'three')],
  ['has its lines in another order', `${HEAD}tried: ${YOUNG}\nchecked: ${YOUNG}\nwaiting: 3\n`],
  ['has a line twice', `${GOOD}waiting: 3\n`],
  ['has a line more', `${GOOD}note: x\n`],
  ['is cut off in its last line', GOOD.trimEnd()],
];

describe('the bell for what waits for the human engineer', () => {
  it.each(IN_FORM)('shows %s', (_case, text, painted) => {
    expect(bellOf(text)).toBe(painted);
  });

  it.each(OUT_OF_FORM)('shows the mark without a link when the file %s', (_case, text) => {
    expect(bellOf(text)).toBe(MARK);
  });

  it.each([
    ['there is no file', LANE],
    ['the project folder is not given', undefined],
    ['the project folder is in no checkout', '/srv/nowhere'],
  ])('shows the mark without a link when %s', (_case, projectDir) => {
    const probe = computerWith({});
    expect(formatOwnerAttention(gatherOwnerJobs('true', projectDir, NOW, probe))).toBe(MARK);
  });

  describe.each([undefined, 'false', 'TRUE'])('with the setting %s', (setting) => {
    it('shows nothing, whatever the file says, and does not read it', () => {
      const unread: RepositoryProbe = {
        ...computerWith({}),
        readText: () => {
          throw new Error('the file was read');
        },
      };
      expect(gatherOwnerJobs(setting, PRIMARY, NOW, unread)).toBeUndefined();
      for (const text of [...IN_FORM, ...OUT_OF_FORM].map(([, file]) => file)) {
        const probe = computerWhereFileSays(text);
        expect(gatherOwnerJobs(setting, LANE, NOW, probe)).toBeUndefined();
      }
    });
  });

  it.each([
    ['the primary checkout', PRIMARY],
    ['a worktree of it', LANE],
  ])('reads the file of the folder the session was started in, %s', (_case, projectDir) => {
    const probe = computerWith({
      [`${PRIMARY}/${PATH_IN_CHECKOUT}`]: counted(YOUNG, YOUNG, 3),
      [`${LANE}/${PATH_IN_CHECKOUT}`]: counted(YOUNG, YOUNG, 7),
      [`${OTHER}/${PATH_IN_CHECKOUT}`]: counted(YOUNG, YOUNG, 8),
    });
    expect(formatOwnerAttention(gatherOwnerJobs('true', projectDir, NOW, probe))).toContain(
      '\u{1F514}3',
    );
  });
});
