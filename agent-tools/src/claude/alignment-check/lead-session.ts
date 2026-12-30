/**
 * Which session the Lead Coordinator is in, by the claim that the Lead holds.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { parseCollaborationRegistry } from '../../collaboration-state/state-parsers.js';
import { ACTIVE_CLAIMS_PATH } from '../../practice-substrate/live-types.js';
import type { CheckPorts } from './ports.js';

const LEAD_ROLE = 'lead-coordinator';

/**
 * Whether the claims of a checkout name another session than this one as the Lead's.
 *
 * @remarks
 * Of two such claims the one made last holds. Whether a claim is still fresh does not count, since that
 * does not show who is there.
 *
 * @returns `false` also where there is no such claim or it cannot be read: a report to a session that
 *   is not the Lead's is better than none.
 */
export function isLedByAnother(
  checkout: string,
  sessionId: string,
  ports: Pick<CheckPorts, 'readText'>,
): boolean {
  const lead = leadSessionPrefix(ports.readText(posix.join(checkout, ACTIVE_CLAIMS_PATH)));
  return lead !== undefined && !sessionId.startsWith(lead);
}

/** The first characters of the id of the Lead's session, or `undefined` where no claim tells them. */
function leadSessionPrefix(text: string | undefined): string | undefined {
  const registry = text === undefined ? undefined : parseCollaborationRegistry(text);
  if (registry?.ok !== true) {
    return undefined;
  }
  return registry.value.claims
    .filter(({ role }) => role === LEAD_ROLE)
    .toSorted((one, other) => Date.parse(other.claimed_at) - Date.parse(one.claimed_at))[0]
    ?.agent_id.session_id_prefix;
}
