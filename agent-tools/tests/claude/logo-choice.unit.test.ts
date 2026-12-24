import type { Logo } from '../../src/claude/logo';
import {
  chooseLogo,
  isDuring,
  localCalendarDay,
  type LogoCatalogue,
} from '../../src/claude/logo-choice';

const EVERYDAY: Logo = { name: 'everyday', frames: [[[{ text: 'e', ink: 'green' }]]] };
const OTHER: Logo = { name: 'other', frames: [[[{ text: 'o', ink: 'green' }]]] };
const FESTIVE: Logo = { name: 'festive', frames: [[[{ text: 'f', ink: 'gold' }]]] };

const CATALOGUE: LogoCatalogue = {
  logos: [EVERYDAY, OTHER, FESTIVE],
  holidays: [{ logo: FESTIVE, from: { month: 12, day: 20 }, to: { month: 1, day: 2 } }],
};
const ORDINARY_DAY = { month: 6, day: 15 };
const HOLIDAY = { month: 12, day: 25 };

describe('isDuring', () => {
  const overYearEnd = { from: { month: 12, day: 20 }, to: { month: 1, day: 2 } };
  const inOneYear = { from: { month: 3, day: 30 }, to: { month: 4, day: 2 } };

  it.each([
    { month: 12, day: 19, during: false },
    { month: 12, day: 20, during: true },
    { month: 12, day: 31, during: true },
    { month: 1, day: 1, during: true },
    { month: 1, day: 2, during: true },
    { month: 1, day: 3, during: false },
    { month: 7, day: 25, during: false },
  ])(
    'is $during on $month/$day for a holiday that runs over the year end',
    ({ during, ...day }) => {
      expect(isDuring(overYearEnd, day)).toBe(during);
    },
  );

  it.each([
    { month: 3, day: 29, during: false },
    { month: 3, day: 30, during: true },
    { month: 4, day: 1, during: true },
    { month: 4, day: 2, during: true },
    { month: 4, day: 3, during: false },
  ])('is $during on $month/$day for a holiday inside one year', ({ during, ...day }) => {
    expect(isDuring(inOneYear, day)).toBe(during);
  });
});

describe('localCalendarDay', () => {
  it('reads the local day at both ends of it, counting months from 1', () => {
    expect(localCalendarDay(new Date(2026, 11, 1, 0, 0))).toEqual({ month: 12, day: 1 });
    expect(localCalendarDay(new Date(2027, 0, 6, 23, 59))).toEqual({ month: 1, day: 6 });
  });
});

describe('chooseLogo', () => {
  it.each([undefined, '', '  '])('shows the default, without a warning, for %j', (logo) => {
    expect(chooseLogo({ logo, holidays: undefined }, ORDINARY_DAY, CATALOGUE)).toEqual({
      logo: EVERYDAY,
      warning: undefined,
    });
  });

  it('shows the named logo, a holiday logo included, on any day', () => {
    const named = (logo: string) =>
      chooseLogo({ logo, holidays: undefined }, ORDINARY_DAY, CATALOGUE);
    expect(named(' other ')).toEqual({ logo: OTHER, warning: undefined });
    expect(named('festive')).toEqual({ logo: FESTIVE, warning: undefined });
  });

  it('shows the default for an unknown name, with a warning that gives every name', () => {
    const { logo, warning } = chooseLogo(
      { logo: 'no-such-logo', holidays: undefined },
      ORDINARY_DAY,
      CATALOGUE,
    );
    expect(logo).toBe(EVERYDAY);
    for (const word of ['PRACTICE_STATUSLINE_LOGO', 'everyday', 'other', 'festive', 'none']) {
      expect(warning).toContain(word);
    }
  });

  it('puts the holiday logo in place of the chosen one, and keeps the warning', () => {
    const inHoliday = (logo: string) =>
      chooseLogo({ logo, holidays: undefined }, HOLIDAY, CATALOGUE);
    expect(inHoliday('other')).toEqual({ logo: FESTIVE, warning: undefined });
    expect(inHoliday('no-such-logo').logo).toBe(FESTIVE);
    expect(inHoliday('no-such-logo').warning).toContain('PRACTICE_STATUSLINE_LOGO');
  });

  it.each(['off', ' OFF '])('keeps the chosen logo in a holiday when holidays are %j', (off) => {
    expect(chooseLogo({ logo: 'other', holidays: off }, HOLIDAY, CATALOGUE).logo).toBe(OTHER);
  });

  it('shows no logo for none, holiday or not', () => {
    for (const day of [ORDINARY_DAY, HOLIDAY]) {
      expect(chooseLogo({ logo: 'none', holidays: undefined }, day, CATALOGUE)).toEqual({
        logo: undefined,
        warning: undefined,
      });
    }
  });
});
