/**
 * Covers `--direct-messaging` on `claims open`: the opened claim's notes carry
 * the declaration, after any `--notes` text, and a claim opened without the
 * flag carries no such note. The flag takes no value: a bare word after it
 * stays a positional, which the dispatcher rejects.
 *
 * What the declaration does to the F-95 refusal is covered by
 * `claims-open-watcher-gate.unit.test.ts`.
 */
import { describe, expect, it } from 'vitest';

import { createClaimFromOptions } from '../../src/collaboration-state/cli-claim-commands';
import { parseOptions } from '../../src/collaboration-state/cli-options';
import { type CollaborationAgentId } from '../../src/collaboration-state/types';

const woodland: CollaborationAgentId = {
  agent_name: 'Woodland Creeping Petal',
  platform: 'codex',
  model: 'GPT-5',
  session_id_prefix: '019dd3',
};

function notesOfClaimOpenedWith(extra: readonly string[]): string | undefined {
  return createClaimFromOptions(
    parseOptions([
      'claims',
      'open',
      '--thread',
      'agentic-engineering-enhancements',
      '--area-kind',
      'files',
      '--file',
      'agent-tools/src/collaboration-state/cli-claim-commands.ts',
      '--now',
      '2026-06-12T15:00:00Z',
      ...extra,
      '--intent',
      'Exercise the direct-messaging declaration.',
    ]),
    woodland,
  ).notes;
}

describe('claims open --direct-messaging', () => {
  it('records the declaration in the claim notes', () => {
    expect(notesOfClaimOpenedWith(['--direct-messaging'])).toBe(
      'Opened with --direct-messaging: the opener can message every live session directly.',
    );
  });

  it('keeps the --notes text ahead of the declaration', () => {
    expect(notesOfClaimOpenedWith(['--direct-messaging', '--notes', 'Back by noon.'])).toBe(
      'Back by noon. Opened with --direct-messaging: the opener can message every live session directly.',
    );
  });

  it('leaves the notes alone when the flag is not passed', () => {
    expect(notesOfClaimOpenedWith([])).toBeUndefined();
    expect(notesOfClaimOpenedWith(['--notes', 'Back by noon.'])).toBe('Back by noon.');
  });

  it('takes no value, leaving a bare word after it as a positional', () => {
    const options = parseOptions(['claims', 'open', '--direct-messaging', 'false']);

    expect(options.positionals).toEqual(['false']);
  });
});
