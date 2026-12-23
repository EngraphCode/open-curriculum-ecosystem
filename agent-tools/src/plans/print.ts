/**
 * What the `plans` command prints, word for word.
 *
 * @packageDocumentation
 */

import type { PlanCheck, PlanFault } from './check-plans.js';
import { placeName } from './places.js';

/** One fault on one line, whatever white space a message or a title holds. */
function faultLine({ place, title, heldBy, rule, message, field }: PlanFault): string {
  const plan = placeName({
    place: title === undefined ? place : `${place} (${title})`,
    ...(heldBy !== undefined && { heldBy }),
  });
  const at = field === undefined ? '' : ` [${field}]`;
  return `- ${plan}: ${rule}: ${message}${at}`.replaceAll(/\s+/gu, ' ');
}

/** By code units, which no computer's language changes. */
function inOrder(a: string, b: string): number {
  if (a === b) {
    return 0;
  }
  return a < b ? -1 : 1;
}

function section(title: string, faults: readonly PlanFault[]): readonly string[] {
  const lines = faults
    .toSorted((a, b) => inOrder(a.place, b.place) || inOrder(faultLine(a), faultLine(b)))
    .map(faultLine);
  return [`${title} (${String(faults.length)})`, ...(lines.length === 0 ? ['none'] : lines)];
}

const NO_RULE_RUN = 'No rule was run, and which work is ready is not known.';

/** The errors and the tripwires of a check, each under its heading with its count. */
export function printCheck({ rulesRan, faults }: PlanCheck): readonly string[] {
  const errors = faults.filter(({ severity }) => severity === 'error');
  const warnings = faults.filter(({ severity }) => severity === 'warning');
  return [
    ...section('Errors', errors),
    '',
    ...(rulesRan ? section('Tripwires', warnings) : [NO_RULE_RUN]),
  ];
}
