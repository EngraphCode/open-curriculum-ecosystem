/**
 * An invented event of an agent, which breaks no rule. A test changes one thing
 * in it.
 */

import type { UsageEvent } from '../types.js';

export const AGENT_EVENT: UsageEvent = {
  id: '9f0d2cea-b5c3-52f7-9850-c5a9b5b184e4',
  type: 'UsageEvent',
  form: 1,
  serves: '11111111-2222-4333-8444-555555555555',
  run: 'review',
  role: 'reviewer',
  started_by: 'c88c2a0e-3d35-5f99-b66d-b18ee68bbe94',
  continues: 'none',
  started_at: '2027-01-04T10:00:00.000Z',
  ended_at: '2027-01-04T10:31:00.000Z',
  active_seconds: 1080,
  stretches: [
    { from: '2027-01-04T10:00:00.000Z', to: '2027-01-04T10:04:00.000Z' },
    { from: '2027-01-04T10:17:00.000Z', to: '2027-01-04T10:31:00.000Z' },
  ],
  turns: 41,
  compactions: 0,
  brief_characters: 2400,
  proofs_passed_at: '2027-01-04T10:28:30.000Z',
  tokens: [
    {
      model: 'claude-opus-5-6',
      effort: 'medium',
      input: 60,
      cache_write_1h: 0,
      cache_write_5m: 310_000,
      cache_read: 3_900_000,
      output: 36_000,
    },
  ],
  web_searches: 0,
  web_fetches: 2,
  host: 'computer',
  harness: 'claude-code',
  harness_versions: ['2.1.0'],
  ended: 'finished',
  counts: 'complete',
  not_known: [],
};
