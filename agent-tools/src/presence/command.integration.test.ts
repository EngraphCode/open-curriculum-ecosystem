import { err, ok, type Result } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { type CommandRun } from '../core/terminal-output.js';
import { runPresence } from './command.js';
import { type PresenceReadings } from './decide-presence.js';

const silent = (): Result<string, Error> => ok('');

/** A computer in use, which remembers what was last said unless its disk is full. */
function computer({ isMac = true, diskFull = false, playSound = silent } = {}): (
  ...argv: readonly string[]
) => CommandRun {
  let saidAway = false;
  const readings: PresenceReadings = {
    isMac,
    now: () => 0,
    saidAway: () => ok(saidAway),
    screenLocked: () => ok(false),
    idleTime: () => ok(0),
    attention: () => ({ legible: true, waitingForPerson: [], sessions: [] }),
  };
  const recordSaidAway = (said: boolean): Result<void, Error> => {
    if (diskFull) {
      return err(new Error('the disk is full'));
    }
    saidAway = said;
    return ok(undefined);
  };
  return (...argv) => runPresence({ argv, readings, recordSaidAway, playSound });
}

describe('runPresence', () => {
  it('gives the answer alone on the first line, with an exit code of its own', () => {
    const mac = computer();
    expect(mac()).toMatchObject({ exitCode: 0, output: ['here', expect.any(String)] });
    mac('away');
    expect(mac()).toMatchObject({ exitCode: 10, output: ['away', expect.any(String)] });
    const other = computer({ isMac: false });
    expect(other()).toMatchObject({ exitCode: 11, output: ['unknown', expect.any(String)] });
  });

  it('goes back to measuring once they are back', () => {
    const mac = computer();
    expect(mac('away').exitCode).toBe(0);
    expect(mac('back').exitCode).toBe(0);
    expect(mac().output[0]).toBe('here');
  });

  it('gives no answer to a call it does not know, and records nothing', () => {
    const mac = computer();
    expect(mac('here')).toMatchObject({ exitCode: 2, output: [] });
    expect(mac('away', 'now')).toMatchObject({ exitCode: 2, output: [] });
    expect(mac().output[0]).toBe('here');
  });

  it('plays the sound only when they are here, and says when it did not play', () => {
    let played = 0;
    const playSound = (): Result<string, Error> => {
      played += 1;
      return played === 1 ? ok('') : err(new Error('ETIMEDOUT'));
    };
    const mac = computer({ playSound });
    mac('away');
    expect(mac('sound').exitCode).toBe(0);
    expect(played).toBe(0);
    mac('back');
    expect(mac('sound').exitCode).toBe(0);
    expect(mac('sound')).toEqual({ exitCode: 2, output: [], errors: ['Not played: ETIMEDOUT'] });
  });

  it('says so when what they said could not be recorded', () => {
    expect(computer({ diskFull: true })('away')).toEqual({
      exitCode: 2,
      output: [],
      errors: ['Not recorded: the disk is full'],
    });
  });
});
