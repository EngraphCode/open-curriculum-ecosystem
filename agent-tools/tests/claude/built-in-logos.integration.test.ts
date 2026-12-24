import type { Logo } from '../../src/claude/logo';
import { BUILT_IN_LOGOS } from '../../src/claude/logos/index';
import { renderStatusline, type StatuslineParts } from '../../src/claude/statusline-render';

const PARTS: StatuslineParts = {
  identity: '|name',
  identityPrefix: undefined,
  ownerJobsOpen: undefined,
  ownerJobsLink: undefined,
  dir: '|directory',
  branch: '|branch',
  dirty: false,
  worktree: undefined,
  usedPercentage: undefined,
  fiveHourPercentage: undefined,
  fiveHourResetSeconds: undefined,
  sevenDayPercentage: undefined,
  sevenDayResetSeconds: undefined,
  model: '|model',
  sessionShape: undefined,
  coordinationBranch: undefined,
  coordinationPlace: undefined,
  error: undefined,
  effortLevel: undefined,
};

const ANSI_CODE = new RegExp(String.raw`${String.fromCodePoint(27)}\[[0-9;]*m`, 'g');

/** The rows of a logo's drawing at a redraw count, without colour: its marks, then its text. */
const drawnRows = (logo: Logo, logoFrame: number): string[] =>
  renderStatusline(PARTS, { logo, logoFrame }).replaceAll(ANSI_CODE, '').split('\n');

const EVERY_LOGO = [...BUILT_IN_LOGOS.orgs, ...BUILT_IN_LOGOS.holidays.map(({ logo }) => logo)];

describe.each(EVERY_LOGO.map((logo) => ({ name: logo.name, logo })))(
  'the $name logo',
  ({ logo }) => {
    const redraws = logo.frames.map((_, counter) => drawnRows(logo, counter));

    it('starts the text at one column in every row, and keeps it there as it cycles', () => {
      const textRows = redraws.flat().filter((row) => row.includes('|'));
      const columns = textRows.map((row) => [...row].indexOf('|'));
      expect(new Set(columns).size).toBe(1);
    });

    it('gives every row of every frame one width, and every frame one height', () => {
      const widths = logo.frames
        .flat()
        .map((row) => [...row.map(({ text }) => text).join('')].length);
      expect(new Set(widths).size).toBe(1);
      expect(new Set(redraws.map((rows) => rows.length)).size).toBe(1);
    });

    it('looks different at each redraw until the cycle ends', () => {
      const pictures = logo.frames.map((_, logoFrame) =>
        renderStatusline(PARTS, { logo, logoFrame }),
      );
      expect(new Set(pictures).size).toBe(logo.frames.length);
    });
  },
);
