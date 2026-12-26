/**
 * Render coverage for the ArcAngel wing: beside the identity when a rapid
 * channel is live, nothing in its place otherwise, and its position in both
 * layouts, without a logo and with one.
 */
import { describe, expect, it } from 'vitest';

import type { Logo } from '../../src/claude/logo';
import { CYAN, DIM, GREEN, MAGENTA, RESET } from '../../src/claude/statusline-ansi';
import { renderStatusline, type StatuslineParts } from '../../src/claude/statusline-render';
import { type SessionShape } from '../../src/claude/statusline-session-shape';

const SEP = `${DIM} · ${RESET}`;

const FEATHER = '\u{1FAB6}';

/** A row of the test logo as the renderer paints it. */
const markRow = (row: string): string => `${GREEN}${row}${RESET}`;

function parts(sessionShape: SessionShape | undefined): StatuslineParts {
  return {
    identity: 'Monsoon guards Cirrus',
    ownerAttention: undefined,
    effortLevel: undefined,
    identityPrefix: 'a1b2c3',
    sessionMarks: undefined,
    dir: 'repo',
    branch: undefined,
    dirty: false,
    worktree: undefined,
    usedPercentage: undefined,
    fiveHourPercentage: undefined,
    fiveHourResetSeconds: undefined,
    sevenDayPercentage: undefined,
    sevenDayResetSeconds: undefined,
    model: undefined,
    sessionShape,
    presence: undefined,
    coordinationBranch: undefined,
    coordinationPlace: undefined,
    error: undefined,
  };
}

const CHANNEL_LIVE: SessionShape = { arcActive: true };
const NO_CHANNEL: SessionShape = { arcActive: false };

// Name + session_id_prefix: the identity segment carries the cross-repo join key (WS3).
const IDENTITY = `${MAGENTA}Monsoon guards Cirrus (a1b2c3)${RESET}`;
const PLACE = `${CYAN}repo${RESET}`;

describe('renderStatusline — the ArcAngel wing', () => {
  it('renders the wing beside the identity when a channel is live', () => {
    expect(renderStatusline(parts(CHANNEL_LIVE))).toBe(`${IDENTITY}${SEP}${FEATHER}\n${PLACE}`);
  });

  it('renders the identity alone when no channel is live', () => {
    expect(renderStatusline(parts(NO_CHANNEL))).toBe(`${IDENTITY}\n${PLACE}`);
  });

  it('renders the identity alone for an unresolved (undefined) shape', () => {
    expect(renderStatusline(parts(undefined))).toBe(`${IDENTITY}\n${PLACE}`);
  });

  it('keeps the wing on the summary row, ordered before the model row and the branch', () => {
    const rendered = renderStatusline({
      ...parts(CHANNEL_LIVE),
      model: 'Fable 5',
      usedPercentage: 12,
      branch: 'feat/statusline-enhancements',
    });

    const wingAt = rendered.indexOf(FEATHER);
    const modelAt = rendered.indexOf('Fable 5');
    const branchAt = rendered.indexOf('feat/statusline-enhancements');
    expect(wingAt).toBeGreaterThan(-1);
    expect(wingAt).toBeLessThan(modelAt);
    expect(modelAt).toBeLessThan(branchAt);
  });

  it('shows the wing even when identity is unavailable', () => {
    expect(renderStatusline({ ...parts(CHANNEL_LIVE), identity: undefined })).toBe(
      `${FEATHER}\n${PLACE}`,
    );
  });
});

describe('renderStatusline — whether the person is here', () => {
  it.each([
    ['here', '\u{1F4BB}'],
    ['away', '\u{1F6B6}'],
    ['no answer', '\u{2754}'],
  ] as const)('shows %s as one icon, with a live channel or without', (presence, icon) => {
    expect(renderStatusline({ ...parts(NO_CHANNEL), presence })).toBe(
      `${IDENTITY}${SEP}${icon}\n${PLACE}`,
    );
    const [row] = renderStatusline({
      ...parts(CHANNEL_LIVE),
      presence,
      ownerAttention: { kind: 'number', waiting: 3, link: 'https://example.com/jobs' },
    }).split('\n');
    expect(row).toContain(`${IDENTITY}${SEP}${FEATHER} ${icon}${SEP}`);
    expect(row).toContain('\u{1F514}3');
  });
});

describe('renderStatusline — the ArcAngel wing in the logo layout', () => {
  const MARK = ['aaaa', 'bbbb', 'cccc', 'dddd'] as const;
  const LOGO: Logo = {
    name: 'test',
    frames: [MARK.map((text) => [{ text, ink: 'green' }])],
  };
  const GAP = '  ';

  it('trails the wing on the identity row', () => {
    const out = renderStatusline(parts(CHANNEL_LIVE), { logo: LOGO });
    // model and context share row 1, so the bare-dir location lands on row 2
    // (identity, empty model+context row, location) rather than row 3.
    expect(out.split('\n').slice(0, 4)).toEqual([
      `${markRow(MARK[0])}${GAP}${IDENTITY}${SEP}${FEATHER}`,
      markRow(MARK[1]),
      `${markRow(MARK[2])}${GAP}${PLACE}`,
      markRow(MARK[3]),
    ]);
  });

  it('leaves the identity alone on its row when no channel is live', () => {
    const out = renderStatusline(parts(NO_CHANNEL), { logo: LOGO });
    expect(out.split('\n')[0]).toBe(`${markRow(MARK[0])}${GAP}${IDENTITY}`);
  });

  it('renders the wing alone on the identity row when identity is unavailable', () => {
    const out = renderStatusline({ ...parts(CHANNEL_LIVE), identity: undefined }, { logo: LOGO });
    expect(out.split('\n')[0]).toBe(`${markRow(MARK[0])}${GAP}${FEATHER}`);
  });
});
