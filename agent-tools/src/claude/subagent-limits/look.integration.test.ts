import { describe, expect, it } from 'vitest';

import { lookAtEvent, lookAtLimit, type LookPorts } from './look.js';

const SESSION = '/projects/work/s1.jsonl';
const FOLDER = '/projects/work/s1/subagents';
const PAYLOAD = JSON.stringify({ session_id: 's1', transcript_path: SESSION });

const at = (clock: string): string => `2000-01-01T${clock}:00.000Z`;

/** A transcript of an agent that was started at a time, and is in a call since then. */
const working = (clock: string): string =>
  [
    { type: 'user', timestamp: at(clock), message: { content: 'the job' } },
    {
      type: 'assistant',
      timestamp: at(clock),
      message: {
        id: 't1',
        content: [{ type: 'tool_use', id: 'c1', name: 'Bash', input: { command: 'wait-for-it' } }],
      },
    },
  ]
    .map((row) => JSON.stringify(row))
    .join('\n');

/** A computer in memory, whose lock may be held by another process. */
function computer(agents: Readonly<Record<string, string>>): {
  readonly files: Map<string, string>;
  readonly at: (clock: string, isLocked?: boolean) => LookPorts;
} {
  const files = new Map([
    [SESSION, ''],
    ...Object.entries(agents).map(([id, text]) => [`${FOLDER}/agent-${id}.jsonl`, text] as const),
  ]);
  return {
    files,
    at: (clock, isLocked = false) => ({
      now: () => new Date(at(clock)),
      readText: (path) => files.get(path),
      list: (folder) =>
        [...files.keys()]
          .filter((path) => path.startsWith(`${folder}/`))
          .map((path) => path.slice(folder.length + 1)),
      writeText: (path, text) => {
        files.set(path, text);
      },
      alone: (_lock, act) => {
        if (!isLocked) {
          act();
        }
      },
    }),
  };
}

const told = (result: ReturnType<typeof lookAtEvent>): string | undefined =>
  result.ok ? result.value : result.error;

describe('a look at an event', () => {
  it('is silent while no agent is over a limit', () => {
    const { at: portsAt } = computer({ a1: working('09:00') });

    expect(told(lookAtEvent(PAYLOAD, '/checkout', portsAt('09:20')))).toBeUndefined();
  });

  it('names an agent that is over, its call, and what to do', () => {
    const { at: portsAt } = computer({ a1: working('09:00') });

    const message = told(lookAtEvent(PAYLOAD, '/checkout', portsAt('09:40')));

    expect(message).toContain('a1');
    expect(message).toContain('40 minutes');
    expect(message).toContain('Bash wait-for-it');
    expect(message).toContain('TaskStop');
  });

  it('tells of an agent once, and of the next one that goes over', () => {
    const { at: portsAt } = computer({ a1: working('09:00'), b2: working('09:20') });

    lookAtEvent(PAYLOAD, '/checkout', portsAt('09:40'));
    const quiet = told(lookAtEvent(PAYLOAD, '/checkout', portsAt('09:45')));
    const next = told(lookAtEvent(PAYLOAD, '/checkout', portsAt('09:55')));

    expect(quiet).toBeUndefined();
    expect(next).toContain('b2');
    expect(next).not.toContain('a1');
  });

  it('tells again of an agent that was started again and went over again', () => {
    const { files, at: portsAt } = computer({ a1: working('09:00') });
    lookAtEvent(PAYLOAD, '/checkout', portsAt('09:40'));
    files.set(`${FOLDER}/agent-a1.jsonl`, working('10:00'));
    lookAtEvent(PAYLOAD, '/checkout', portsAt('10:10'));

    expect(told(lookAtEvent(PAYLOAD, '/checkout', portsAt('10:40')))).toContain('a1');
  });

  it('does not look again within the shortest wait between two looks', () => {
    const { files, at: portsAt } = computer({});
    lookAtEvent(PAYLOAD, '/checkout', portsAt('09:40'));
    files.set(`${FOLDER}/agent-a1.jsonl`, working('09:00'));

    expect(told(lookAtEvent(PAYLOAD, '/checkout', portsAt('09:40')))).toBeUndefined();
    expect(told(lookAtEvent(PAYLOAD, '/checkout', portsAt('09:42')))).toContain('a1');
  });

  it('says once that the transcripts cannot be read, and what to mend', () => {
    const { files, at: portsAt } = computer({});
    files.delete(SESSION);

    expect(told(lookAtEvent(PAYLOAD, '/checkout', portsAt('09:00')))).toContain(SESSION);
    expect(told(lookAtEvent(PAYLOAD, '/checkout', portsAt('09:10')))).toBeUndefined();
  });

  it('gives an error for a payload that names no session', () => {
    const { at: portsAt } = computer({});

    expect(lookAtEvent('{}', '/checkout', portsAt('09:00')).ok).toBe(false);
  });
});

describe('a look when an agent reaches the limit', () => {
  it('looks also just after another look', () => {
    const { files, at: portsAt } = computer({});
    lookAtEvent(PAYLOAD, '/checkout', portsAt('09:40'));
    files.set(`${FOLDER}/agent-a1.jsonl`, working('09:00'));

    expect(told(lookAtLimit(PAYLOAD, '/checkout', portsAt('09:40')))).toContain('a1');
  });

  it('tells rather than keep silent where another process holds the lock', () => {
    const { at: portsAt } = computer({ a1: working('09:00') });

    expect(told(lookAtLimit(PAYLOAD, '/checkout', portsAt('09:40', true)))).toContain('a1');
  });
});
