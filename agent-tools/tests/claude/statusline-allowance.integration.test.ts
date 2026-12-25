import { join } from 'node:path';

import { type AllowanceFs, saveAllowance } from '../../src/claude/statusline-allowance';
import { emitStatusline } from '../../src/claude/statusline-emit';
import { planStatuslineExecution } from '../../src/claude/statusline-identity-input';

/**
 * The save of one session's allowance figures. No IO (ADR-078): an in-memory
 * file system stands in, which truncates before it writes, as a real one does,
 * and records each state the session's file passes through.
 */

const NOW = '2026-08-12T09:00:00.000Z';
const FILE = join('/base', 'mine.json');
const FIVE = { used_percentage: 23.5, resets_at: 1738425600 };
const SEVEN = { used_percentage: 41, resets_at: 1738857600 };

function memoryFs(seed: Record<string, string> = {}) {
  const files = new Map<string, string>(Object.entries(seed));
  const states: (string | undefined)[] = [];
  const modes: number[] = [];
  const observe = () => states.push(files.get(FILE));
  const fs: AllowanceFs = {
    mkdirSync: (_path, options) => {
      modes.push(options.mode);
    },
    writeFileSync: (path, data, options) => {
      modes.push(options.mode);
      files.set(path, '');
      observe();
      files.set(path, data);
      observe();
    },
    renameSync: (from, to) => {
      files.set(to, files.get(from) ?? '');
      files.delete(from);
      observe();
    },
  };
  return { fs, files, states, modes };
}

/** The inputs of a payload, parsed as the adapter parses it. */
function inputsOf(payload: object, seed = 'mine') {
  const plan = planStatuslineExecution(JSON.stringify({ session_id: seed, ...payload }));
  if (plan.kind !== 'render') {
    throw new Error('the payload does not render');
  }
  return plan.inputs;
}

const savedBy = (payload: object) => {
  const world = memoryFs();
  saveAllowance(inputsOf(payload), NOW, '/base', world.fs);
  const saved: unknown = JSON.parse(world.files.get(FILE) ?? 'null');
  return { ...world, saved };
};

const refuse = () => {
  throw new Error('EACCES');
};

describe('saveAllowance', () => {
  it('saves the windows the payload carries and the time, and nothing else from it', () => {
    const { saved, files, modes } = savedBy({
      cwd: '/secret/place',
      cost: { total_cost_usd: 3 },
      rate_limits: { five_hour: FIVE, seven_day: SEVEN, spend_limit: { used_percentage: 9 } },
    });
    expect(saved).toEqual({ rate_limits: { five_hour: FIVE, seven_day: SEVEN }, written_at: NOW });
    expect([...files.keys()]).toEqual([FILE]);
    expect(modes).toEqual([0o700, 0o600]);
  });

  it('saves a window that has a share and no reset, and not one that has a reset and no share', () => {
    const { saved } = savedBy({
      rate_limits: { five_hour: { used_percentage: 0 }, seven_day: { resets_at: 1738857600 } },
    });
    expect(saved).toEqual({ rate_limits: { five_hour: { used_percentage: 0 } }, written_at: NOW });
  });

  it('saves nothing when no window has a share, or the seed is outside the form', () => {
    expect(savedBy({}).files.size).toBe(0);
    expect(savedBy({ rate_limits: { five_hour: { resets_at: 1 } } }).files.size).toBe(0);
    const world = memoryFs();
    saveAllowance(inputsOf({ rate_limits: { five_hour: FIVE } }, 'a/b'), NOW, '/base', world.fs);
    expect(world.files.size).toBe(0);
  });

  it('changes no file of another session', () => {
    const others = {
      [join('/base', 'theirs.json')]: 'kept',
      [join('/base', 'theirs.json.tmp')]: 'half',
    };
    const world = memoryFs(others);
    saveAllowance(inputsOf({ rate_limits: { five_hour: FIVE } }), NOW, '/base', world.fs);
    expect(Object.fromEntries(world.files)).toMatchObject(others);
    expect(world.files.size).toBe(3);
  });

  it('never shows a reader half a file', () => {
    const before = JSON.stringify({ rate_limits: { five_hour: SEVEN }, written_at: NOW });
    const world = memoryFs({ [FILE]: before });
    saveAllowance(inputsOf({ rate_limits: { five_hour: FIVE } }), NOW, '/base', world.fs);
    const after = JSON.stringify({ rate_limits: { five_hour: FIVE }, written_at: NOW });
    expect(new Set(world.states)).toEqual(new Set([before, after]));
  });

  it('leaves the statusline as it was when the file system refuses every call', () => {
    const refusing: AllowanceFs = { mkdirSync: refuse, writeFileSync: refuse, renameSync: refuse };
    const payload = JSON.stringify({ session_id: 'mine', rate_limits: { five_hour: FIVE } });
    const out = emitStatusline(payload, {
      env: {},
      nowIso: () => NOW,
      today: () => ({ month: 8, day: 12 }),
      catalogue: { orgs: [], holidays: [] },
      appendEntry: () => undefined,
      saveAllowance: (inputs, nowIso) => saveAllowance(inputs, nowIso, '/base', refusing),
      render: () => 'RENDERED\n',
    });
    expect(out).toBe('RENDERED\n');
  });
});
