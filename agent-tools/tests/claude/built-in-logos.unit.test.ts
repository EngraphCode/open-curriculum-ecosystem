import { chooseLogo } from '../../src/claude/logo-choice';
import { BUILT_IN_LOGOS } from '../../src/claude/logos/index';

const EVERY_LOGO = [...BUILT_IN_LOGOS.orgs, ...BUILT_IN_LOGOS.holidays.map(({ logo }) => logo)];

describe('the built-in logos', () => {
  it.each(EVERY_LOGO.map((logo) => ({ name: logo.name, logo })))(
    'gives every row of every $name frame one width, and every frame one height',
    ({ logo }) => {
      const widths = logo.frames
        .flat()
        .map((row) => [...row.map(({ text }) => text).join('')].length);
      expect(new Set(widths).size).toBe(1);
      expect(new Set(logo.frames.map((rows) => rows.length)).size).toBe(1);
    },
  );

  it.each([
    { month: 11, day: 30, name: 'oak' },
    { month: 12, day: 1, name: 'christmas' },
    { month: 1, day: 6, name: 'christmas' },
    { month: 1, day: 7, name: 'oak' },
  ])('shows $name on $month/$day to oak with holidays on', ({ name, ...today }) => {
    const settings = { org: 'oak', enableHolidays: 'true' };
    expect(chooseLogo(settings, today, BUILT_IN_LOGOS).logo?.name).toBe(name);
  });
});
