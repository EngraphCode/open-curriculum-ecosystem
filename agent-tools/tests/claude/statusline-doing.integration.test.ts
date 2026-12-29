/**
 * The `doing:` row's parts joined: what is written is what is read, and the
 * renderer draws it. The files are held in memory.
 */
import { stripVTControlCharacters } from 'node:util';
import { describe, expect, it } from 'vitest';

import { type DoingFs, gatherDoing, writeDoing } from '../../src/claude/statusline-doing';
import { renderStatusline } from '../../src/claude/statusline-render';
import { posixPath } from '../../src/hook-policy/test-helpers/posix-path';

const NOW = new Date('2026-03-04T12:00:00Z');
const TWELVE_MINUTES_AGO = '2026-03-04T11:48:00Z';

/** Files held in memory, by path. */
function memory(): { readonly files: Map<string, string>; readonly fs: DoingFs } {
  const files = new Map<string, string>();
  return {
    files,
    fs: {
      makeDirectory: async () => undefined,
      writeWhole: async (path, text) => {
        files.set(posixPath(path), text);
      },
    },
  };
}

describe('writeDoing and gatherDoing', () => {
  const STATE = '/srv/state';
  const SAID = { words: 'testing', written_at: TWELVE_MINUTES_AGO };

  it("writes the session's file, named by its prefix, which the statusline then reads", async () => {
    const { files, fs } = memory();
    expect((await writeDoing(STATE, 'abc123', SAID, fs)).ok).toBe(true);
    expect([...files.keys()]).toStrictEqual(['/srv/state/abc123.json']);
    const readText = (path: string) => {
      const text = files.get(posixPath(path));
      return text === undefined ? ({ kind: 'absent' } as const) : ({ kind: 'text', text } as const);
    };
    expect(gatherDoing('abc123', NOW, undefined, STATE, readText)).toBe('doing: testing (12m)');
    expect(gatherDoing('def456', NOW, undefined, STATE, readText)).toBeUndefined();
    expect(gatherDoing(undefined, NOW, undefined, STATE, readText)).toBeUndefined();
  });

  it('writes nothing for a prefix that would name another folder', async () => {
    const { files, fs } = memory();
    expect((await writeDoing(STATE, '../x', SAID, fs)).ok).toBe(false);
    expect(files.size).toBe(0);
  });

  it('returns a failed write and does not throw', async () => {
    const { fs } = memory();
    const full: DoingFs = { ...fs, writeWhole: () => Promise.reject(new Error('no room')) };
    const written = await writeDoing(STATE, 'abc123', SAID, full);
    expect(written.ok ? '' : written.error.message).toBe('no room');
  });
});

describe('renderStatusline with the doing row', () => {
  it('draws the row below the rest', () => {
    const parts = {
      identity: undefined,
      identityPrefix: undefined,
      sessionMarks: undefined,
      dir: 'checkout',
      branch: undefined,
      dirty: false,
      worktree: undefined,
      coordinationBranch: undefined,
      coordinationPlace: undefined,
      error: undefined,
      usedPercentage: undefined,
      fiveHourPercentage: undefined,
      fiveHourResetSeconds: undefined,
      sevenDayPercentage: undefined,
      sevenDayResetSeconds: undefined,
      model: undefined,
      sessionShape: undefined,
      presence: undefined,
      ownerAttention: undefined,
      effortLevel: undefined,
    };
    const drawn = renderStatusline(parts, { doing: 'doing: testing (12m)' });
    expect(stripVTControlCharacters(drawn).split('\n').at(-1)).toBe('doing: testing (12m)');
  });
});
