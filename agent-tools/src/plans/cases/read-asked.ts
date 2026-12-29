/**
 * What a run of the cases is asked for on the command line.
 *
 * @packageDocumentation
 */

import { err, map, ok, type Result } from '@oaknational/result';

import { parseFlags } from '../../core/parse-flags.js';
import type { Choice } from './choose-cases.js';
import { readShare, WHOLE, type Share } from './share-cases.js';

/** The cases that are run, or that the command is to say how it is used. */
export type Asked =
  | { readonly help: true }
  | { readonly help: false; readonly choice: Choice; readonly share: Share };

/** Read the share, which is of all the cases and never of a few that were chosen. */
function shareOf(asked: string | undefined, { rules, families }: Choice): Result<Share, string> {
  if (asked === undefined) {
    return ok(WHOLE);
  }
  return rules.length + families.length > 0
    ? err('--share is of all the cases, so it goes with no --rule and no --family.')
    : readShare(asked);
}

/** Read the flags, or say what is wrong with them. */
export function readAsked(argv: readonly string[]): Result<Asked, string> {
  const flags = parseFlags({
    args: [...argv],
    options: {
      rule: { type: 'string', multiple: true },
      family: { type: 'string', multiple: true },
      share: { type: 'string' },
      help: { type: 'boolean' },
    },
  });
  if (!flags.ok) {
    return err(flags.error.message);
  }
  const { rule: rules = [], family: families = [], share, help = false } = flags.value;
  if (help) {
    return ok({ help });
  }
  const choice = { rules, families };
  return map(shareOf(share, choice), (read): Asked => ({ help, choice, share: read }));
}
