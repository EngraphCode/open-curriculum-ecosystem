/**
 * The logos the statusline carries, and the holidays that change them.
 *
 * @remarks
 * To add a logo, write its data file beside this one and list it here. Its name
 * is then accepted by `PRACTICE_STATUSLINE_LOGO` and shown in the warning for a
 * name that matches nothing. To add a holiday, list its logo and dates too.
 *
 * @packageDocumentation
 */

import type { LogoCatalogue } from '../logo-choice.js';
import { CHRISTMAS } from './christmas.js';
import { OAK } from './oak.js';

/** Every built-in logo, the default first, and every holiday. */
export const BUILT_IN_LOGOS: LogoCatalogue = {
  logos: [OAK, CHRISTMAS],
  holidays: [{ logo: CHRISTMAS, from: { month: 12, day: 1 }, to: { month: 1, day: 6 } }],
};
