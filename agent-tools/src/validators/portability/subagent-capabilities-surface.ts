/**
 * The capability map as the sub-agent leg reads it: `capabilities.json`, which gives a declared
 * capability tier its model on each platform. The leg refuses when it is absent, unreadable,
 * not a regular file or does not parse, since no declared capability could then be rendered.
 *
 * @packageDocumentation
 */

import { err, type Result } from '@oaknational/result';

import {
  CAPABILITIES_PATH,
  parseCapabilities,
  type CapabilityModels,
} from '../../subagent-declarations/capabilities.js';

import { refusing, SUBAGENT_SUBJECT, textOf } from './projection-issues.js';
import type { RuleProjectionFs } from './rule-projection-fs.js';

const REFUSING = refusing(SUBAGENT_SUBJECT);

/** The capability map: present, read and parsed, or the refusal naming it. */
export async function readCapabilities(
  projectionFs: RuleProjectionFs,
): Promise<Result<CapabilityModels, string>> {
  const read = await projectionFs.readEntry(CAPABILITIES_PATH);
  if (read.kind === 'absent') {
    return err(
      `${CAPABILITIES_PATH}: no capability map, so no capability renders a model; ${REFUSING}`,
    );
  }
  if (read.kind === 'foreign') {
    return err(
      `${CAPABILITIES_PATH}: not a regular file; the capability map is read only from a regular file; ${REFUSING}`,
    );
  }
  const text = textOf(CAPABILITIES_PATH, read, SUBAGENT_SUBJECT);
  if (!text.ok) {
    return text;
  }
  const parsed = parseCapabilities(text.value);
  return parsed.ok ? parsed : err(`${parsed.error}; ${REFUSING}`);
}
