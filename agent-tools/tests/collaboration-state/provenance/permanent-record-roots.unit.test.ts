import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { PERMANENT_RECORD_ROOTS } from '../../../src/collaboration-state/provenance/permanent-record-roots';
import {
  runProvenanceCheck,
  type ProvenanceScanIo,
} from '../../../src/collaboration-state/provenance/provenance-scan';

const EVENT_ID = '2ff03ded';

/** A repository that keeps no `.agent/rules/`, whose one citation of the event is in `citingPage`. */
function repositoryCiting(citingPage: string): ProvenanceScanIo {
  return {
    listEventFilenames: () => ok([`${EVENT_ID}-aaaa-4000-8000-000000000000.json`]),
    listDocPaths(root) {
      if (root.startsWith('.agent/rules')) {
        return err(`ENOENT: no such file or directory, scandir '${root}'`);
      }
      return ok(citingPage.startsWith(`${root}/`) ? [citingPage] : []);
    },
    readText: () => ok(`the worked instance is event ${EVENT_ID}`),
    exists: () => false,
  };
}

describe('PERMANENT_RECORD_ROOTS', () => {
  it.each([
    'docs/architecture/architectural-decisions/199-comms-event-rotation-phenotype.md',
    'docs/engineering/build-system.md',
    '.agent/practice-core/decision-records/a-decision.md',
    '.agent/memory/active/patterns/a-pattern.md',
    '.agent/memory/executive/a-contract.md',
    '.agent/directives/principles.md',
    '.agent/skills/cognition/reason/references/a-page.md',
    '.agent/reference/merge-bot.md',
    '.agent/sub-agents/components/behaviours/a-component.md',
  ])('refuses to let an uncovered event be archived while %s cites it', (citingPage) => {
    const result = runProvenanceCheck(
      {
        eventDirs: ['comms'],
        docRoots: PERMANENT_RECORD_ROOTS,
        digestPath: 'digest.md',
        candidateEventIds: [EVENT_ID],
      },
      repositoryCiting(citingPage),
    );
    expect(result).toMatchObject({ ok: true, value: { violations: [EVENT_ID] } });
  });
});
