import type { Logo } from '../../src/claude/logo';
import { emitStatusline, type EmitDeps } from '../../src/claude/statusline-emit';

const ACME: Logo = { name: 'acme', frames: [[[{ text: 'a', ink: 'green' }]]] };
const FESTIVE: Logo = { name: 'festive', frames: [[[{ text: 'f', ink: 'gold' }]]] };

const PAYLOAD = '{"session_id":"c32a7d1d-a40b-4864-b4cd-bc4332a3e362"}';

/**
 * Constant success deps, branch-free; failure tests override the single
 * member they break (testing-strategy branch-free fake rule; ADR-078).
 * These tests pin the COMPOSITION contracts the pure helpers cannot:
 * append-before-planning, the choice of logo, and a setting's warning preceding
 * every outcome — noop, render, and render-throw alike.
 */
function fakeDeps(): {
  deps: EmitDeps;
  appended: { path: string; payload: string; nowIso: string }[];
} {
  const appended: { path: string; payload: string; nowIso: string }[] = [];
  return {
    appended,
    deps: {
      env: {},
      nowIso: () => '2026-08-12T09:00:00.000Z',
      today: () => ({ month: 8, day: 12 }),
      catalogue: {
        orgs: [ACME],
        holidays: [{ logo: FESTIVE, from: { month: 12, day: 20 }, to: { month: 1, day: 2 } }],
      },
      appendEntry(path, payload, nowIso) {
        appended.push({ path, payload, nowIso });
      },
      saveAllowance: () => undefined,
      render: () => 'RENDERED\n',
    },
  };
}

/** A renderer that shows only which logo it was given. */
const namedLogo: EmitDeps['render'] = (_inputs, logo) => `logo=${logo?.name}`;

describe('emitStatusline', () => {
  it('logs the raw payload before planning — malformed and noop payloads are exactly the ones a diagnosis needs', () => {
    const { deps, appended } = fakeDeps();
    const out = emitStatusline('not json {{{', {
      ...deps,
      env: { PRACTICE_STATUSLINE_LOG_FILE: '/d/s.log' },
    });
    expect(appended).toEqual([
      { path: '/d/s.log', payload: 'not json {{{', nowIso: '2026-08-12T09:00:00.000Z' },
    ]);
    expect(out).toBe('');
  });

  it('emits the misconfiguration warning alone on a noop payload — silence must never read as "nothing arrived"', () => {
    const { deps } = fakeDeps();
    const out = emitStatusline('{}', {
      ...deps,
      env: { PRACTICE_STATUSLINE_LOG_FILE: '/d/notes.txt' },
    });
    expect(out).toContain('PRACTICE_STATUSLINE_LOG_FILE');
    expect(out.endsWith('\n')).toBe(true);
  });

  it('renders with the warning prefixed when the config is invalid and the payload renders', () => {
    const { deps } = fakeDeps();
    const out = emitStatusline(PAYLOAD, {
      ...deps,
      env: { PRACTICE_STATUSLINE_LOG_FILE: '/d/notes.txt' },
    });
    expect(out).toContain('PRACTICE_STATUSLINE_LOG_FILE');
    expect(out).toContain('RENDERED');
    expect(out.indexOf('PRACTICE_STATUSLINE_LOG_FILE')).toBeLessThan(out.indexOf('RENDERED'));
  });

  it('keeps the warning when rendering throws — the fault token joins it, never replaces it', () => {
    const { deps } = fakeDeps();
    const out = emitStatusline(PAYLOAD, {
      ...deps,
      env: { PRACTICE_STATUSLINE_LOG_FILE: '/d/notes.txt' },
      render: () => {
        throw new Error('render exploded');
      },
    });
    expect(out).toContain('PRACTICE_STATUSLINE_LOG_FILE');
    expect(out).toContain('render exploded');
    expect(out.indexOf('PRACTICE_STATUSLINE_LOG_FILE')).toBeLessThan(
      out.indexOf('render exploded'),
    );
  });

  it('saves the allowance of a payload that renders even when rendering throws', () => {
    const { deps } = fakeDeps();
    const saved: (number | undefined)[] = [];
    const saving: EmitDeps = {
      ...deps,
      saveAllowance: (inputs) => saved.push(inputs.fiveHourPercentage),
      render: () => {
        throw new Error('render exploded');
      },
    };
    emitStatusline('not json {{{', saving);
    emitStatusline('{"rate_limits":{"five_hour":{"used_percentage":7}}}', saving);
    expect(saved).toEqual([7]);
  });

  it('renders cleanly with no logging and no warning under an unset environment', () => {
    const { deps, appended } = fakeDeps();
    const out = emitStatusline(PAYLOAD, deps);
    expect(appended).toEqual([]);
    expect(out).toBe('RENDERED\n');
  });
});

/** Deps on a day inside the holiday, whose output names the logo. */
const inHoliday = () => ({
  ...fakeDeps().deps,
  render: namedLogo,
  today: () => ({ month: 12, day: 25 }),
});

describe('the logo through the composed path', () => {
  it('renders the logo the settings and the day select', () => {
    const org = { PRACTICE_STATUSLINE_ORG: 'acme' };
    const holidays = { PRACTICE_STATUSLINE_ENABLE_HOLIDAYS: 'true' };
    expect(emitStatusline(PAYLOAD, inHoliday())).toBe('logo=undefined');
    expect(emitStatusline(PAYLOAD, { ...inHoliday(), env: org })).toBe('logo=acme');
    expect(emitStatusline(PAYLOAD, { ...inHoliday(), env: { ...org, ...holidays } })).toBe(
      'logo=festive',
    );
  });

  it('warns of each logo setting it cannot use, above the statusline and on a noop payload', () => {
    const misset = {
      ...inHoliday(),
      env: { PRACTICE_STATUSLINE_ORG: 'nobody', PRACTICE_STATUSLINE_ENABLE_HOLIDAYS: 'yes' },
    };
    const lines = emitStatusline(PAYLOAD, misset).split('\n');
    expect(lines[0]).toContain('PRACTICE_STATUSLINE_ORG');
    expect(lines[1]).toContain('PRACTICE_STATUSLINE_ENABLE_HOLIDAYS');
    expect(lines[2]).toBe('logo=undefined');
    expect(emitStatusline('{}', misset)).toContain('PRACTICE_STATUSLINE_ORG');
  });
});

describe('cloud-seat seed through the composed path', () => {
  it('renders from the stripped platform session id, not the harness payload id', () => {
    const { deps } = fakeDeps();
    let seenSeed: string | undefined;
    const out = emitStatusline(JSON.stringify({ session_id: 'harness-uuid' }), {
      ...deps,
      env: { CLAUDE_CODE_REMOTE_SESSION_ID: 'cse_01FV6rZz5BjSkApAUL6FAj72' },
      render: (inputs) => {
        seenSeed = inputs.seed;
        return 'RENDERED\n';
      },
    });

    expect(out).toBe('RENDERED\n');
    expect(seenSeed).toBe('01FV6rZz5BjSkApAUL6FAj72');
  });
});

describe('explicit Practice seed precedence through the composed path', () => {
  it('an explicit PRACTICE_AGENT_SESSION_ID_CLAUDE outranks the ambient platform id', () => {
    const { deps } = fakeDeps();
    let seenSeed: string | undefined;
    emitStatusline(JSON.stringify({ session_id: 'harness-uuid' }), {
      ...deps,
      env: {
        PRACTICE_AGENT_SESSION_ID_CLAUDE: 'explicit-operator-seed',
        CLAUDE_CODE_REMOTE_SESSION_ID: 'cse_01FV6rZz5BjSkApAUL6FAj72',
      },
      render: (inputs) => {
        seenSeed = inputs.seed;
        return 'RENDERED\n';
      },
    });

    expect(seenSeed).toBe('explicit-operator-seed');
  });
});
