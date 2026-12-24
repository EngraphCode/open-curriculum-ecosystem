import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { resolveSaidAwayFile } from './said-away.js';

const HOME = join('/srv', 'a-person');

describe('resolveSaidAwayFile', () => {
  it('is in the state directory that the environment names', () => {
    const stateHome = join('/srv', 'state');
    expect(resolveSaidAwayFile({ XDG_STATE_HOME: stateHome }, HOME)).toBe(
      join(stateHome, 'practice-presence', 'said-away'),
    );
  });

  it('is in the home when the environment names none, or no whole path', () => {
    const inHome = join(HOME, '.local', 'state', 'practice-presence', 'said-away');
    expect(resolveSaidAwayFile({}, HOME)).toBe(inHome);
    expect(resolveSaidAwayFile({ XDG_STATE_HOME: '' }, HOME)).toBe(inHome);
    expect(resolveSaidAwayFile({ XDG_STATE_HOME: 'state' }, HOME)).toBe(inHome);
  });
});
