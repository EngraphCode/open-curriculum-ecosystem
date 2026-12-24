import type { Logo } from '../../src/claude/logo';
import {
  chooseLogo,
  isDuring,
  localCalendarDay,
  type LogoCatalogue,
} from '../../src/claude/logo-choice';

const FIRST: Logo = { name: 'first', frames: [[[{ text: '1', ink: 'green' }]]] };
const SECOND: Logo = { name: 'second', frames: [[[{ text: '2', ink: 'green' }]]] };
const FESTIVE: Logo = { name: 'festive', frames: [[[{ text: 'f', ink: 'gold' }]]] };

const CATALOGUE: LogoCatalogue = {
  orgs: [FIRST, SECOND],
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
  it('takes the day of the computer’s own zone where UTC has another, counting months from 1', () => {
    const instant = {
      getMonth: () => 11,
      getDate: () => 1,
      getUTCMonth: () => 10,
      getUTCDate: () => 30,
    };
    expect(localCalendarDay(instant)).toEqual({ month: 12, day: 1 });
  });
});

/** The choice in the holiday, unless another day is given. */
const choose = (org?: string, enableHolidays?: string, today = HOLIDAY) =>
  chooseLogo({ org, enableHolidays }, today, CATALOGUE);

describe('chooseLogo', () => {
  it.each([undefined, '', '  '])('shows no logo, holiday or not, when both are %j', (unset) => {
    expect(choose(unset, unset)).toEqual({ logo: undefined, warnings: [] });
    expect(choose(unset, unset, ORDINARY_DAY)).toEqual({ logo: undefined, warnings: [] });
  });

  it.each(['second', ' Second '])('shows the logo of the organisation named by %j', (org) => {
    expect(choose(org)).toEqual({ logo: SECOND, warnings: [] });
  });

  it.each(['no-such-org', 'festive'])(
    'shows no logo for %j, with a warning that gives every name',
    (org) => {
      const { logo, warnings } = choose(org);
      expect(logo).toBeUndefined();
      expect(warnings).toHaveLength(1);
      for (const word of ['PRACTICE_STATUSLINE_ORG', 'first', 'second']) {
        expect(warnings[0]).toContain(word);
      }
    },
  );

  it.each(['true', ' TRUE '])('shows the holiday logo in a holiday, org or not, for %j', (on) => {
    expect(choose(undefined, on)).toEqual({ logo: FESTIVE, warnings: [] });
    expect(choose('second', on)).toEqual({ logo: FESTIVE, warnings: [] });
  });

  it('shows the holiday logo, and still warns, when the organisation is unknown', () => {
    const { logo, warnings } = choose('no-such-org', 'true');
    expect(logo).toBe(FESTIVE);
    expect(warnings).toHaveLength(1);
  });

  it('goes back to the organisation, or to no logo, when the holiday is over', () => {
    expect(choose('second', 'true', ORDINARY_DAY).logo).toBe(SECOND);
    expect(choose(undefined, 'true', ORDINARY_DAY).logo).toBeUndefined();
  });

  it('keeps holidays off, without a warning, for false', () => {
    expect(choose('second', ' False ')).toEqual({ logo: SECOND, warnings: [] });
  });

  it('keeps holidays off, with a warning, for a value that is neither true nor false', () => {
    const { logo, warnings } = choose('second', 'yes');
    expect(logo).toBe(SECOND);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('PRACTICE_STATUSLINE_ENABLE_HOLIDAYS');
  });
});
