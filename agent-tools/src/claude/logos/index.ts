/**
 * The logos the statusline carries.
 *
 * @remarks
 * To add an organisation's logo, write its data file beside this one and list it
 * under `orgs`; a colour that no logo has used yet is one more line in `COLOURS`, in
 * `logo.ts`. Its name is then accepted by `PRACTICE_STATUSLINE_ORG` and shown
 * in the warning for a name that matches nothing. To add a holiday, list its logo
 * and dates under `holidays`.
 *
 * @packageDocumentation
 */

import type { LogoCatalogue } from '../logo-choice.js';
import { CHRISTMAS } from './christmas.js';
import { ENGRAPH } from './engraph.js';
import { JCDOTNET } from './jcdotnet.js';
import { OAK } from './oak.js';
import { PRACTICE } from './practice.js';

/** Every organisation's logo and every holiday. */
export const BUILT_IN_LOGOS: LogoCatalogue = {
  orgs: [OAK, JCDOTNET, ENGRAPH, PRACTICE],
  holidays: [{ logo: CHRISTMAS, from: { month: 12, day: 1 }, to: { month: 1, day: 6 } }],
};
