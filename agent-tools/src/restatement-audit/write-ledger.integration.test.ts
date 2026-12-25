import path from 'node:path';

import { unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { inMemoryAtomicFileSystem } from '../core/test-helpers/in-memory-atomic-file-system.js';
import { inMemorySyncFileSystem } from '../core/test-helpers/in-memory-sync-file-system.js';

import { parseFixLedger } from './render-ledger.js';
import { renderLedger } from './write-ledger.js';

const REPO = path.resolve('/repo');
const CHECKPOINT = path.join(REPO, 'audit', 'meta.result.json');
const OUT_DIR = path.join(REPO, 'audit', 'out');
const LEDGER_JSON = path.join(OUT_DIR, 'fix-ledger.v1.json');
const LEDGER_MD = path.join(OUT_DIR, 'fix-ledger.v1.md');
const ELSEWHERE_JSON = path.resolve('/elsewhere/notes.json');
const ELSEWHERE_MD = path.resolve('/elsewhere/notes.md');
const PATHS = { metaResultPath: 'audit/meta.result.json', outDir: 'audit/out' };

const ROW = {
  disposition: 'held-for-review',
  id: 'H1',
  factClass: 'status-assertion',
  subject: 'G1',
  predicate: 'status',
  verdict: 'latent',
  instances: [
    { id: 'f1', file: 'a.md', line: 3, quote: 'done', valueNorm: 'done' },
    { id: 'f2', file: 'c.md', line: 4, quote: 'done', valueNorm: 'done' },
  ],
  heldNote: 'voters disagreed',
};
const FILES = {
  [CHECKPOINT]: JSON.stringify({ ok: true, rows: [ROW] }),
  [ELSEWHERE_JSON]: 'kept json',
  [ELSEWHERE_MD]: 'kept markdown',
};
const LINKS = { [LEDGER_JSON]: ELSEWHERE_JSON, [LEDGER_MD]: ELSEWHERE_MD };

describe('renderLedger', () => {
  it('puts both ledger files in the output folder and changes no file outside it', async () => {
    const { disk, textAt } = inMemoryAtomicFileSystem(FILES, LINKS);

    const rendered = await renderLedger(PATHS, {
      repoRoot: REPO,
      files: inMemorySyncFileSystem({ files: FILES, links: LINKS }),
      makeDirectory: async () => undefined,
      disk,
    });

    expect(rendered.ok).toBe(true);
    expect(textAt(ELSEWHERE_JSON)).toBe('kept json');
    expect(textAt(ELSEWHERE_MD)).toBe('kept markdown');
    const ledger = unwrap(parseFixLedger(JSON.parse(textAt(LEDGER_JSON) ?? '')));
    expect(ledger.rows.map((row) => row.id)).toEqual([ROW.id]);
    expect(textAt(LEDGER_MD)).toContain(ROW.id);
  });

  it('names the output folder when a ledger file cannot be written', async () => {
    const { disk } = inMemoryAtomicFileSystem(FILES, {});

    const rendered = await renderLedger(PATHS, {
      repoRoot: REPO,
      files: inMemorySyncFileSystem({ files: FILES }),
      makeDirectory: async () => undefined,
      disk: { ...disk, rename: () => Promise.reject(new Error('no space left')) },
    });

    expect(unwrapErr(rendered).message).toContain(OUT_DIR);
  });
});
