/**
 * A computer in memory, for the tests of the goal alignment check: each command gives a set answer.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { CheckInput } from '../ports.js';
import type { WatchPorts } from '../watch.js';

/** The checkout that the tests run in. */
export const CHECKOUT = '/project/work/tools';

const RECORDS = '/project/office/ledger';

/** The list of repositories that the settings name. */
export const LIST_PATH = `${RECORDS}/list.json`;

/** The settings file of the tests, whose minimum wait is an hour. */
export const SETTINGS_PATH = `${CHECKOUT}/.claude/logs/alignment-check/settings.json`;

/** The input of every ask. */
export const INPUT: CheckInput = { environment: {}, checkout: CHECKOUT };

/** What a test sets and reads. */
export interface FakeComputer {
  readonly files: Map<string, string>;
  /**
   * What each command gives: by git's verb and last word where that is set, as `for-each-ref refs/heads`, by
   * `gh open` for the list of open pull requests, by git's verb, as `status`, or else by its name.
   */
  readonly answers: Map<string, Result<string, string>>;
  /** When files were last changed, by their paths. */
  readonly changes: Map<string, Date>;
  /** Parts of the paths that cannot be written. */
  readonly unwritable: Set<string>;
  /** Its ports at a time of day. A sleep moves the clock on. */
  readonly at: (time: string) => WatchPorts;
}

const FILES: readonly (readonly [string, string])[] = [
  [
    SETTINGS_PATH,
    JSON.stringify({
      records: RECORDS,
      repositories: 'list.json',
      goals: 'aims',
      leaveOut: ['someone/ledger'],
      minimumWaitMinutes: 60,
    }),
  ],
  [
    LIST_PATH,
    JSON.stringify({
      repositories: [
        { full_name: 'someone/ledger', access: 'write', workspace_folder: 'office' },
        { full_name: 'someone/tools', access: 'write', workspace_folder: 'work' },
      ],
    }),
  ],
  [`${CHECKOUT}/.git`, ''],
  [
    `${CHECKOUT}/.agent/sub-agents/templates/goal-alignment-reporter.md`,
    '---\ndescription: Reports.\nclaude:\n  model: some-model\n---\n',
  ],
];

const ANSWERS: readonly (readonly [string, Result<string, string>])[] = [
  ['git', ok('2000-01-01T09:00:00Z 1111 origin/main\n')],
  ['ls-tree', ok('aims/2000-01-01.md\n')],
  ['gh', ok('[]\n')],
  ['ls-remote', ok('ref: refs/heads/main\tHEAD\n1111\tHEAD\n1111\trefs/heads/main\n')],
  ['for-each-ref refs/heads', ok('')],
  [
    'claude',
    ok(JSON.stringify({ is_error: false, subtype: 'success', result: 'Verdict: aligned' })),
  ],
];

/** A project of one repository beside its records, with something new in it. */
export function fakeComputer(): FakeComputer {
  const files = new Map(FILES);
  const answers = new Map<string, Result<string, string>>(ANSWERS);
  const changes = new Map<string, Date>();
  const unwritable = new Set<string>();
  const at = (time: string): WatchPorts => {
    let now = Date.parse(`2000-01-01T${time}:00.000Z`);
    return {
      now: () => new Date(now),
      sleep: (milliseconds) => {
        now += milliseconds;
        return Promise.resolve();
      },
      self: { pid: 1, started: 'now' },
      isRunning: () => false,
      readText: (path) => files.get(path),
      list: (folder) => [
        ...new Set(
          [...files.keys()]
            .filter((path) => path.startsWith(`${folder}/`))
            .map((path) => path.slice(folder.length + 1).split('/')[0]),
        ),
      ],
      changedAt: (path) => changes.get(path),
      writeText: (path, text) => {
        if ([...unwritable].some((part) => path.includes(part))) {
          throw new Error('no space left');
        }
        files.set(path, text);
      },
      remove: (path) => {
        files.delete(path);
      },
      alone: (_lock, act) => {
        act();
      },
      run: ({ command, args }) => {
        const [, , verb = ''] = args;
        const keys = [`${verb} ${args.at(-1) ?? ''}`, verb, `${command} ${args[5] ?? ''}`, command];
        const key = keys.find((one) => answers.has(one)) ?? '';
        return Promise.resolve(answers.get(key) ?? err('unknown command'));
      },
    };
  };
  return { files, answers, changes, unwritable, at };
}
