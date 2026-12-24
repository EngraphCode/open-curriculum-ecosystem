import path from 'node:path';

import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { atomicTextWriter } from '../collaboration-state/atomic-file.js';
import { inMemorySyncFileSystem } from '../core/test-helpers/in-memory-sync-file-system.js';

import { renderLedger } from './render-ledger-cli.js';
import { parseFixLedger } from './render-ledger.js';

const REPO = path.resolve('/repo');
const CHECKPOINT = path.join(REPO, 'audit', 'meta.result.json');
const OUT_DIR = path.join(REPO, 'audit', 'out');
const LEDGER_JSON = path.join(OUT_DIR, 'fix-ledger.v1.json');
const LEDGER_MD = path.join(OUT_DIR, 'fix-ledger.v1.md');
const ELSEWHERE_JSON = path.resolve('/elsewhere/notes.json');
const ELSEWHERE_MD = path.resolve('/elsewhere/notes.md');
const FLAGS = { metaResultPath: 'audit/meta.result.json', outDir: 'audit/out' };

/**
 * The files on a disk where a write follows a link at the path it is given,
 * and a rename takes the place of whatever holds the new name, as POSIX says.
 */
function disk(files: Readonly<Record<string, string>>, links: Readonly<Record<string, string>>) {
  const texts = new Map(Object.entries(files));
  const linked = new Map(Object.entries(links));
  return {
    textAt: (filePath: string) => texts.get(linked.get(filePath) ?? filePath),
    writer: atomicTextWriter({
      writeSyncedFile: async (filePath, text) => {
        texts.set(linked.get(filePath) ?? filePath, text);
      },
      rename: async (oldPath, newPath) => {
        linked.delete(newPath);
        texts.set(newPath, texts.get(oldPath) ?? '');
        texts.delete(oldPath);
      },
      link: async () => undefined,
      remove: async () => undefined,
      syncDirectory: async () => undefined,
    }),
  };
}

describe('renderLedger', () => {
  it('puts both ledger files in the output folder and changes no file outside it', async () => {
    const files = {
      [CHECKPOINT]: JSON.stringify({ ok: true, rows: [] }),
      [ELSEWHERE_JSON]: 'kept json',
      [ELSEWHERE_MD]: 'kept markdown',
    };
    const links = { [LEDGER_JSON]: ELSEWHERE_JSON, [LEDGER_MD]: ELSEWHERE_MD };
    const { textAt, writer } = disk(files, links);

    const rendered = await renderLedger(FLAGS, {
      repoRoot: REPO,
      files: inMemorySyncFileSystem({ files, links }),
      makeDirectory: async () => undefined,
      writeText: writer,
    });

    expect(rendered.ok).toBe(true);
    expect(unwrap(parseFixLedger(JSON.parse(textAt(LEDGER_JSON) ?? ''))).rows).toEqual([]);
    expect(textAt(LEDGER_MD)).toContain('0 row(s)');
    expect(textAt(ELSEWHERE_JSON)).toBe('kept json');
    expect(textAt(ELSEWHERE_MD)).toBe('kept markdown');
  });
});
