import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import {
  formatCollaborationStateIntegrityReport,
  validateCollaborationStateIntegrity,
} from '../../src/collaboration-state/state-integrity';
import {
  jsonSurfaces,
  readSurfaceText,
} from '../../src/collaboration-state/state-integrity-surfaces';
import {
  makeTempCollaborationRepo,
  removeDirectory,
  removeFile,
  writeJson,
  writeText,
} from '../test-helpers/temp-collaboration-state';

describe('collaboration state integrity validator', () => {
  it('passes a clean true-JSON collaboration estate and ignores comms-seen cursors', async () => {
    const repoRoot = await makeTempCollaborationRepo();
    try {
      const report = await validateCollaborationStateIntegrity({
        repoRoot,
        coordinationHome: repoRoot,
      });

      expect(report.findings).toStrictEqual([]);
      expect(formatCollaborationStateIntegrityReport(report)).toContain('OK');
    } finally {
      await removeDirectory(repoRoot);
    }
  });

  it('reports malformed comms events by path', async () => {
    const repoRoot = await makeTempCollaborationRepo();
    try {
      await writeText(
        join(repoRoot, '.agent/state/collaboration/comms/bad-event.json'),
        '{ "schema_version": "2.0.0", "body": "unterminated',
      );

      const report = await validateCollaborationStateIntegrity({
        repoRoot,
        coordinationHome: repoRoot,
      });

      expect(report.findings).toHaveLength(1);
      expect(report.findings[0]?.path).toBe('.agent/state/collaboration/comms/bad-event.json');
      expect(report.findings[0]?.message).toContain('malformed JSON');
    } finally {
      await removeDirectory(repoRoot);
    }
  });

  it('reports a contract-violating registry with the parser leg’s own loud message, before schema validation', async () => {
    // The contract-parser gate fires ahead of Ajv, and the finding carries
    // the parser's message verbatim (a wrapping slip would prefix it).
    const repoRoot = await makeTempCollaborationRepo();
    try {
      await writeJson(join(repoRoot, '.agent/state/collaboration/active-claims.json'), {
        schema_version: '1.4.0',
        claims: ['not an object'],
      });

      const report = await validateCollaborationStateIntegrity({
        repoRoot,
        coordinationHome: repoRoot,
      });

      expect(report.findings).toStrictEqual([
        {
          path: '.agent/state/collaboration/active-claims.json',
          message: 'claim entries must be objects',
        },
      ]);
    } finally {
      await removeDirectory(repoRoot);
    }
  });

  it('reads a comms event file that vanished between the listing and the read as absent, not as a fault', async () => {
    // The enumerated file carries its directory's optionality.
    const repoRoot = await makeTempCollaborationRepo();
    try {
      const eventPath = join(repoRoot, '.agent/state/collaboration/comms/vanishing.json');
      await writeText(eventPath, '{}');

      const eventSurfaces = (await jsonSurfaces(repoRoot, repoRoot)).filter((surface) =>
        surface.path.endsWith('vanishing.json'),
      );
      expect(eventSurfaces.map((surface) => surface.optionalWhenAbsent)).toStrictEqual([true]);

      await removeFile(eventPath);
      for (const surface of eventSurfaces) {
        expect(await readSurfaceText(surface)).toBeUndefined();
      }
    } finally {
      await removeDirectory(repoRoot);
    }
  });

  it('reports schema-invalid true-JSON files without stopping at the first finding', async () => {
    const repoRoot = await makeTempCollaborationRepo();
    try {
      await writeJson(join(repoRoot, '.agent/state/collaboration/comms/empty-event.json'), {});
      await writeJson(join(repoRoot, '.agent/state/collaboration/conversations/bad-thread.json'), {
        schema_version: '1.1.0',
        conversation_id: 'bad-thread',
      });

      const report = await validateCollaborationStateIntegrity({
        repoRoot,
        coordinationHome: repoRoot,
      });

      expect(report.findings.map((finding) => finding.path)).toStrictEqual([
        '.agent/state/collaboration/comms/empty-event.json',
        '.agent/state/collaboration/conversations/bad-thread.json',
      ]);
    } finally {
      await removeDirectory(repoRoot);
    }
  });

  it('reports timestamp format violations as schema-invalid', async () => {
    const repoRoot = await makeTempCollaborationRepo();
    try {
      await writeJson(join(repoRoot, '.agent/state/collaboration/comms/bad-time.json'), {
        schema_version: '2.0.0',
        event_id: 'bad-time',
        created_at: 'not-a-date',
        kind: 'narrative',
        author: {
          agent_name: 'Woodland Creeping Petal',
          platform: 'codex',
          model: 'GPT-5',
          session_id_prefix: '019dd3',
        },
        title: 'Bad time',
        body: 'This event has an invalid timestamp.',
      });

      const report = await validateCollaborationStateIntegrity({
        repoRoot,
        coordinationHome: repoRoot,
      });

      expect(report.findings[0]?.path).toBe('.agent/state/collaboration/comms/bad-time.json');
      expect(report.findings[0]?.message).toContain('Invalid ISO datetime');
    } finally {
      await removeDirectory(repoRoot);
    }
  });

  it('treats absent untracked-by-design surfaces as clean (fresh checkout / CI)', async () => {
    const repoRoot = await makeTempCollaborationRepo();
    try {
      // ADR-199 Phase-3 untracked the instance tier, so a fresh checkout (e.g.
      // CI) has NONE of these on disk: the comms/ directory, active-claims.json,
      // or closed-claims.archive.json. That absence is the clean state, not an
      // integrity fault — the validator must not crash on any of them.
      await removeDirectory(join(repoRoot, '.agent/state/collaboration/comms'));
      await removeFile(join(repoRoot, '.agent/state/collaboration/active-claims.json'));
      await removeFile(join(repoRoot, '.agent/state/collaboration/closed-claims.archive.json'));

      const report = await validateCollaborationStateIntegrity({
        repoRoot,
        coordinationHome: repoRoot,
      });

      expect(report.findings).toStrictEqual([]);
      expect(formatCollaborationStateIntegrityReport(report)).toContain('OK');
    } finally {
      await removeDirectory(repoRoot);
    }
  });

  it('validates the machine-local surfaces at the coordination home, not the invoking checkout', async () => {
    // A linked worktree's repo-local claims and comms are decoys:
    // clean-or-absent locally while the canonical home store is corrupt.
    // The validator must find the corruption at the HOME and name the
    // absolute home path so an operator can locate the file.
    const repoRoot = await makeTempCollaborationRepo();
    const coordinationHome = await makeTempCollaborationRepo();
    try {
      const corruptPath = join(
        coordinationHome,
        '.agent/state/collaboration/comms/corrupt-event.json',
      );
      await writeText(corruptPath, '{ "event_id": "unterminated');

      const report = await validateCollaborationStateIntegrity({ repoRoot, coordinationHome });

      expect(report.findings).toHaveLength(1);
      expect(report.findings[0]?.path).toBe(corruptPath);
      expect(report.findings[0]?.message).toContain('malformed JSON');
    } finally {
      await removeDirectory(repoRoot);
      await removeDirectory(coordinationHome);
    }
  });

  it('accepts a legacy pending-migration registry at the home without a finding', async () => {
    // The estate mid-rollout: the home's live registry still carries the
    // flat commit_queue shape the runtime migrates on first contact. That
    // is a valid state, not corruption — the runtime contract pin must not
    // fire on it (Ajv still validates the legacy shape via the schema's
    // wider version enum).
    const repoRoot = await makeTempCollaborationRepo();
    const coordinationHome = await makeTempCollaborationRepo();
    try {
      await writeText(
        join(coordinationHome, '.agent/state/collaboration/active-claims.json'),
        `${JSON.stringify({ schema_version: '1.3.0', commit_queue: [], claims: [] }, null, 2)}\n`,
      );

      const report = await validateCollaborationStateIntegrity({ repoRoot, coordinationHome });

      expect(report.findings).toStrictEqual([]);
    } finally {
      await removeDirectory(repoRoot);
      await removeDirectory(coordinationHome);
    }
  });

  it('hard-fails when a tracked collaboration directory is missing', async () => {
    const repoRoot = await makeTempCollaborationRepo();
    try {
      // conversations/ stays tracked (repo-tier decision provenance), so its
      // absence is a genuine integrity fault, not the untracked-by-design case.
      await removeDirectory(join(repoRoot, '.agent/state/collaboration/conversations'));

      // The raw filesystem error names the directory in host separators, so
      // the expected substring is derived in host form (the POSIX literal on
      // POSIX).
      await expect(
        validateCollaborationStateIntegrity({ repoRoot, coordinationHome: repoRoot }),
      ).rejects.toThrow(join('.agent', 'state', 'collaboration', 'conversations'));
    } finally {
      await removeDirectory(repoRoot);
    }
  });
});
