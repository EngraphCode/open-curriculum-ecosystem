/**
 * Which logo a statusline redraw shows.
 *
 * @remarks
 * Pure: the settings, the date and the catalogue of logos are all passed in.
 * The named logo is shown, except that during a holiday the holiday's logo takes
 * its place. `none` always hides the logo column, holiday or not.
 *
 * @packageDocumentation
 */

import type { Logo } from './logo.js';

/** The `PRACTICE_STATUSLINE_LOGO` value that hides the logo column. */
const NO_LOGO = 'none';
/** The `PRACTICE_STATUSLINE_HOLIDAYS` value that turns holiday logos off. */
const HOLIDAYS_OFF = 'off';

/** A day of any year: `month` counts from 1, so December is 12. */
export interface CalendarDay {
  readonly month: number;
  readonly day: number;
}

/** A logo that replaces the chosen one from one day to another, both included. */
export interface HolidayOverride {
  readonly logo: Logo;
  readonly from: CalendarDay;
  /** The last day. When it comes before `from`, the holiday runs over the year end. */
  readonly to: CalendarDay;
}

/** The logos there are to choose from. The first is the default. */
export interface LogoCatalogue {
  readonly logos: readonly [Logo, ...Logo[]];
  readonly holidays: readonly HolidayOverride[];
}

/** The two settings that bear on the choice, as the environment gives them. */
export interface LogoSettings {
  /** `PRACTICE_STATUSLINE_LOGO` */
  readonly logo: string | undefined;
  /** `PRACTICE_STATUSLINE_HOLIDAYS` */
  readonly holidays: string | undefined;
}

/** The logo to show, or none, and a warning when the setting named no logo. */
export interface LogoChoice {
  readonly logo: Logo | undefined;
  readonly warning: string | undefined;
}

/**
 * The calendar day of an instant, in the computer's own time zone.
 *
 * @param instant - The instant.
 * @returns Its local month and day.
 */
export function localCalendarDay(instant: Date): CalendarDay {
  return { month: instant.getMonth() + 1, day: instant.getDate() };
}

/** Days in calendar order: a later day of the year is a larger number. */
function dayOrder({ month, day }: CalendarDay): number {
  return month * 100 + day;
}

/**
 * Whether a day falls in a holiday, counting its first and last days.
 *
 * @param holiday - The holiday.
 * @param today - The day to test.
 * @returns `true` inside the holiday, including one that runs over the year end.
 */
export function isDuring(
  { from, to }: Pick<HolidayOverride, 'from' | 'to'>,
  today: CalendarDay,
): boolean {
  const hasStarted = dayOrder(today) >= dayOrder(from);
  const hasNotEnded = dayOrder(today) <= dayOrder(to);
  return dayOrder(from) <= dayOrder(to) ? hasStarted && hasNotEnded : hasStarted || hasNotEnded;
}

/** The logo a setting names: the default when it is blank, and with a warning when unknown. */
function namedLogo(setting: string, logos: LogoCatalogue['logos']): LogoChoice {
  const [defaultLogo] = logos;
  if (setting === '') {
    return { logo: defaultLogo, warning: undefined };
  }
  const logo = logos.find(({ name }) => name === setting);
  if (logo !== undefined) {
    return { logo, warning: undefined };
  }
  const names = [...logos.map(({ name }) => name), NO_LOGO].join(', ');
  return {
    logo: defaultLogo,
    warning: `PRACTICE_STATUSLINE_LOGO names no logo — using the default; the names are ${names}`,
  };
}

/**
 * Choose the logo for one redraw.
 *
 * @param settings - The two environment settings, unset or as given.
 * @param today - The local calendar day.
 * @param catalogue - The logos and holidays to choose from.
 * @returns The logo, or `undefined` for no logo column, and any warning.
 */
export function chooseLogo(
  settings: LogoSettings,
  today: CalendarDay,
  catalogue: LogoCatalogue,
): LogoChoice {
  const setting = settings.logo?.trim() ?? '';
  if (setting === NO_LOGO) {
    return { logo: undefined, warning: undefined };
  }
  const chosen = namedLogo(setting, catalogue.logos);
  if (settings.holidays?.trim().toLowerCase() === HOLIDAYS_OFF) {
    return chosen;
  }
  const holiday = catalogue.holidays.find((candidate) => isDuring(candidate, today));
  return holiday === undefined ? chosen : { ...chosen, logo: holiday.logo };
}
