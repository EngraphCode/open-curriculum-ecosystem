import { join } from 'node:path';

import { unwrapOrThrow } from '@oaknational/result';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  isLegacyActiveClaimsText,
  migrateLegacyActiveClaimsFile,
} from '../../src/collaboration-state/active-claims-legacy-migration';
import { readActiveClaimsFile } from '../../src/collaboration-state/state-file-readers';
import { ACTIVE_CLAIMS_SCHEMA_VERSION } from '../../src/collaboration-state/types';
import {
  makeTempDirectory,
  readText,
  removeDirectory,
  writeText,
} from '../test-helpers/temp-collaboration-state';

// A claim row carrying legacy content (an id-less agent and an unrecognised
// field) that must survive the migration unchanged.
const LEGACY_CLAIM = {
  claim_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  agent_id: {
    agent_name: 'Woodland Creeping Petal',
    platform: 'codex',
    model: 'GPT-5',
    session_id_prefix: '019dd3',
  },
  thread: 'legacy-thread',
  areas: [{ kind: 'files', patterns: ['agent-tools/**'] }],
  claimed_at: '2026-08-17T11:00:00Z',
  intent: 'Legacy claim preserved through migration.',
  notes: 'unrecognised-content-preserved',
};

// A second claim, of another agent, area and shape.
const SECOND_LEGACY_CLAIM = {
  claim_id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  agent_id: {
    agent_name: 'Prismatic Waxing Constellation',
    platform: 'claude',
    model: 'claude-opus-5',
    session_id_prefix: '019dcd',
    id: 'e2e793c7-923e-5baa-97f0-2bedfb9b6b50',
  },
  thread: 'second-thread',
  areas: [{ kind: 'plan', patterns: ['some-plan'] }],
  claimed_at: '2026-08-17T11:10:00Z',
  freshness_seconds: 7200,
  intent: 'Second claim preserved through migration.',
};

// Queue rows as a 1.3.0 file could carry them: one whole, one that no parser
// would accept. Neither may hold the claims back.
const LEGACY_QUEUE = [
  {
    intent_id: '11111111-1111-4111-8111-111111111111',
    claim_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    agent_id: {
      agent_name: 'Prismatic Waxing Constellation',
      platform: 'codex',
      model: 'gpt-5.5',
      session_id_prefix: '019dcd',
      id: 'e2e793c7-923e-5baa-97f0-2bedfb9b6b50',
    },
    files: ['agent-tools/src/index.ts'],
    commit_subject: 'feat(queue): an entry of its day',
    queued_at: '2026-08-17T11:30:00.000Z',
    updated_at: '2026-08-17T11:30:00.000Z',
    expires_at: '2026-08-17T12:30:00.000Z',
    phase: 'queued',
  },
  { commit_subject: 'a row with no intent_id', updated_at: 'not-a-timestamp' },
];

function legacyRegistry(): Record<string, unknown> {
  return {
    schema_version: '1.3.0',
    commit_queue: LEGACY_QUEUE,
    claims: [LEGACY_CLAIM, SECOND_LEGACY_CLAIM],
  };
}

describe('legacy active-claims migration', () => {
  let root: string;
  let activePath: string;

  beforeEach(async () => {
    root = await makeTempDirectory('oak-active-claims-migration-');
    activePath = join(root, 'active-claims.json');
    await writeText(activePath, `${JSON.stringify(legacyRegistry(), null, 2)}\n`);
  });

  afterEach(async () => {
    await removeDirectory(root);
  });

  it('detects a legacy file by its commit_queue array', async () => {
    expect(isLegacyActiveClaimsText(await readText(activePath))).toBe(true);
    expect(
      isLegacyActiveClaimsText(
        `{ "schema_version": "${ACTIVE_CLAIMS_SCHEMA_VERSION}", "claims": [] }`,
      ),
    ).toBe(false);
    expect(isLegacyActiveClaimsText('{ not json')).toBe(false);
  });

  it('refuses a legacy file carrying an unknown top-level field loudly, never dropping it on the way through', async () => {
    // The migration spreads the top level like every sibling write, so a
    // field the schema does not know reaches the write gate and is refused
    // there (the gate's own additional-properties verdict at the document
    // root); a reconstruction that rebuilt {schema_version, claims} would
    // have dropped it in silence and migrated anyway.
    const legacyText = `${JSON.stringify(
      { ...legacyRegistry(), unexpected_top_level: 'kept, then refused' },
      null,
      2,
    )}\n`;
    await writeText(activePath, legacyText);

    await expect(migrateLegacyActiveClaimsFile({ activePath })).rejects.toThrow(
      /schema validation failed at \/: must NOT have additional properties/,
    );

    expect(await readText(activePath)).toBe(legacyText);
  });

  it('keeps the text of every claim and drops the queue entries, whole or malformed', async () => {
    await migrateLegacyActiveClaimsFile({ activePath });

    // Raw file text, not a deepEqual on parsed values: the migrated file is
    // byte-identical to the new-shape serialisation of the legacy claims, so
    // a migration that reordered keys or reformatted the rows it does not
    // own reddens here.
    expect(await readText(activePath)).toBe(
      `${JSON.stringify(
        { schema_version: ACTIVE_CLAIMS_SCHEMA_VERSION, claims: legacyRegistry().claims },
        null,
        2,
      )}\n`,
    );
  });

  it('migrates exactly once: a second invocation meets the new shape and no-ops', async () => {
    await migrateLegacyActiveClaimsFile({ activePath });
    const firstText = await readText(activePath);

    await migrateLegacyActiveClaimsFile({ activePath });

    expect(await readText(activePath)).toBe(firstText);
  });

  it('migrates transparently on the first read of a legacy file', async () => {
    const registry = unwrapOrThrow(await readActiveClaimsFile(activePath));

    expect(registry).toStrictEqual({
      schema_version: ACTIVE_CLAIMS_SCHEMA_VERSION,
      claims: [LEGACY_CLAIM, SECOND_LEGACY_CLAIM],
    });
  });
});
