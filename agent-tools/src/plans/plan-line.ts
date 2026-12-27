/**
 * How a plan is named in a line of the print, and what a list is printed with.
 *
 * @packageDocumentation
 */

import type { PlanName } from './answer-rows.js';
import { onOneLine } from './print.js';
import type { RegisterRead } from './read-requests.js';

export const planText = ({ place, title }: PlanName): string => `${title} (${place})`;

export const headOf = (plan: PlanName): string => onOneLine(`- ${planText(plan)}`);

export const lineOf = (plan: PlanName, text: string): string =>
  onOneLine(`- ${planText(plan)}: ${text}`);

export const LIST_UNDER_ERRORS =
  'A plan with an error may be missing from this list, or be on it although it is refused.';

/** The registers of requests of the repositories that were read. */
export interface ReadRegisters {
  /** Each register that was read, with what it does not hold. */
  readonly registers: readonly RegisterRead[];
  /** The name of each repository that names no register. */
  readonly withoutRegister: readonly string[];
}

/** What a list is printed with, beside its rows. */
export interface ListContext extends ReadRegisters {
  /** Whether a plan breaks a rule, so that a plan may be missing from the list. */
  readonly isUnderErrors: boolean;
}
