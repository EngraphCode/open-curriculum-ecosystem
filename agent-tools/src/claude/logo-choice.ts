/**
 * Which logo a statusline redraw shows.
 *
 * @remarks
 * Pure: the settings, the date and the catalogue of logos are all passed in.
 * There is no logo unless a setting asks for one: an organisation's, a holiday's
 * while that holiday lasts, or both, when the holiday's takes the place of the
 * organisation's.
 *
 * @packageDocumentation
 */

import type { Logo } from './logo.js';

/** A day of any year: `month` counts from 1, so December is 12. */
export interface CalendarDay {
  readonly month: number;
  readonly day: number;
}

/** A logo that is shown from one day to another, both included, when holidays are on. */
export interface HolidayOverride {
  readonly logo: Logo;
  readonly from: CalendarDay;
  /** The last day. When it comes before `from`, the holiday runs over the year end. */
  readonly to: CalendarDay;
}

/** The logos there are to choose from. */
export interface LogoCatalogue {
  /** The organisations' logos, each under the lower-case name that its setting takes. */
  readonly orgs: readonly Logo[];
  readonly holidays: readonly HolidayOverride[];
}

/** The two settings that bear on the choice, as the environment gives them. */
export interface LogoSettings {
  /** `PRACTICE_STATUSLINE_ORG` */
  readonly org: string | undefined;
  /** `PRACTICE_STATUSLINE_ENABLE_HOLIDAYS` */
  readonly enableHolidays: string | undefined;
}

/** The logo to show, or none, and a warning for each setting that could not be used. */
export interface LogoChoice {
  readonly logo: Logo | undefined;
  readonly warnings: readonly string[];
}

/**
 * The calendar day of an instant, in the computer's own time zone.
 *
 * @param instant - The instant, as a `Date`: only its local month and day are read.
 * @returns Its local month and day.
 */
export function localCalendarDay(instant: Pick<Date, 'getMonth' | 'getDate'>): CalendarDay {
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

/** The organisation's logo, or a warning when the setting names none of them. */
function readOrg(setting: string | undefined, orgs: readonly Logo[]): LogoChoice {
  const org = setting?.trim().toLowerCase() ?? '';
  const logo = orgs.find(({ name }) => name === org);
  if (org === '' || logo !== undefined) {
    return { logo, warnings: [] };
  }
  const names = orgs.map(({ name }) => name).join(', ');
  const warning = `PRACTICE_STATUSLINE_ORG names no logo — showing none for it; use one of: ${names}`;
  return { logo, warnings: [warning] };
}

/** Whether holiday logos are on, and a warning when the setting is neither true nor false. */
function readEnableHolidays(setting: string | undefined): {
  readonly enabled: boolean;
  readonly warnings: readonly string[];
} {
  const value = setting?.trim().toLowerCase() ?? '';
  const warning =
    'PRACTICE_STATUSLINE_ENABLE_HOLIDAYS must be true or false — holiday logos stay off';
  return {
    enabled: value === 'true',
    warnings: ['', 'true', 'false'].includes(value) ? [] : [warning],
  };
}

/**
 * Choose the logo for one redraw.
 *
 * @param settings - The two environment settings, unset or as given.
 * @param today - The local calendar day.
 * @param catalogue - The logos and holidays to choose from.
 * @returns The logo, or `undefined` for no logo column, and any warnings.
 */
export function chooseLogo(
  settings: LogoSettings,
  today: CalendarDay,
  catalogue: LogoCatalogue,
): LogoChoice {
  const org = readOrg(settings.org, catalogue.orgs);
  const { enabled, warnings } = readEnableHolidays(settings.enableHolidays);
  const holiday = catalogue.holidays.find((candidate) => enabled && isDuring(candidate, today));
  return { logo: holiday?.logo ?? org.logo, warnings: [...org.warnings, ...warnings] };
}
