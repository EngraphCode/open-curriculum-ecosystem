/**
 * Integration tests for what a suite's runs leave in the evidence directory.
 *
 * @remarks
 * The product code composed here is retain.ts with the evidence module; every
 * seam is a constant fake, and the two output ports keep a record of what they
 * received. No real filesystem.
 */

import { err, ok, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { retainEvidence } from './retain.js';
import type { SkillEvalsSeams } from './seams.js';
import { refusingSeams, SCAFFOLD } from './test-helpers/in-memory-seams.js';

const TRACE = JSON.stringify({ type: 'result', result: 'merged' });

describe('retainEvidence', () => {
  it("keeps a run's trace and answer but none of its declared files, and leaves the runner's folder, when the agent's directory cannot be listed", () => {
    const kept = new Map<string, string>();
    const removed: string[] = [];
    const seams: SkillEvalsSeams = {
      ...refusingSeams(),
      readText: () => ok(TRACE),
      openSealed: () => ok(undefined),
      listFiles: () => err(new Error('symlink refused: merged.md')),
      writeText: (path, content) => {
        kept.set(path, content);
        return ok(undefined);
      },
      removeDir: (path) => {
        removed.push(path);
        return ok(undefined);
      },
    };
    const writes = new Map([['case-01', ['merged.md']]]);
    const tracePath = `${SCAFFOLD}/out/trace.jsonl`;
    const retained = retainEvidence(
      { seams, outDir: 'evidence', replacements: [], writes },
      { costUsd: 0, cases: [{ name: 'case-01', arms: { with: [{ tracePath }] } }] },
    );
    expect(unwrapErr(retained).message).toContain('symlink refused');
    expect([...kept]).toEqual([
      ['evidence/traces/case-01.with.1.jsonl', TRACE],
      ['evidence/answers/case-01.with.1.md', 'merged\n'],
    ]);
    expect(removed).toEqual([]);
  });
});
