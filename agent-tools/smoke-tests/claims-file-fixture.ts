/** The sample claim the claims smokes write to a throwaway claims file. */
export const LEGACY_CLAIM = {
  claim_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  // No `id`: the row of a claim opened before the field existed.
  agent_id: {
    agent_name: 'Vintage Pre-Sunset Seat',
    platform: 'codex',
    model: 'gpt-4.9',
    session_id_prefix: '00aa11',
  },
  thread: 'legacy-thread',
  areas: [{ kind: 'files', patterns: ['notes/**'] }],
  claimed_at: '2026-04-27T07:00:00Z',
  intent: 'Pre-sunset legacy row.',
  freshness_seconds: 14400,
  role: 'implementer',
};

/** A current claims file that holds {@link LEGACY_CLAIM} alone. */
export function claimsFileText(): string {
  return `${JSON.stringify({ schema_version: '1.4.0', claims: [LEGACY_CLAIM] }, null, 2)}\n`;
}
