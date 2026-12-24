import { describe, expect, it } from 'vitest';

import { replaceWhole, type ReplaceOps } from './replace-whole.js';

interface MadeFile {
  readonly text: string;
  readonly mode: number;
}

const OLD: MadeFile = { text: 'old', mode: 0o640 };

/** A folder that holds the settings file, and fails at the calls it is told to fail at. */
function folder(...failing: readonly (keyof ReplaceOps)[]): {
  readonly files: Map<string, MadeFile>;
  readonly ops: ReplaceOps;
} {
  const files = new Map([['settings', OLD]]);
  // What a loss of power would leave of the new file: only what was flushed.
  let flushed: MadeFile = { text: '', mode: 0 };
  const step = (name: keyof ReplaceOps): void => {
    if (failing.includes(name)) {
      throw new Error('a made failure');
    }
  };
  const change = (made: Partial<MadeFile>): void => {
    files.set('beside', { text: '', mode: 0, ...files.get('beside'), ...made });
  };
  const ops: ReplaceOps = {
    open: (_path, _flags, mode) => {
      step('open');
      change({ mode });
      return 3;
    },
    write: (_file, text) => {
      step('write');
      change({ text });
    },
    fchmod: (_file, mode) => {
      step('fchmod');
      change({ mode });
    },
    fsync: () => {
      step('fsync');
      flushed = files.get('beside') ?? OLD;
    },
    close: () => {
      step('close');
    },
    rename: () => {
      step('rename');
      files.set('settings', flushed);
      files.delete('beside');
    },
    unlink: (path) => {
      step('unlink');
      files.delete(path);
    },
  };
  return { files, ops };
}

const REPLACEMENT = { path: 'settings', text: 'new', mode: 0o640 };

describe('replaceWhole', () => {
  it('leaves the new text with the old access rights, and no other file', () => {
    const { files, ops } = folder();
    expect(replaceWhole(REPLACEMENT, 'beside', ops).ok).toBe(true);
    expect([...files]).toEqual([['settings', { text: 'new', mode: 0o640 }]]);
  });

  it.each(['open', 'write', 'fchmod', 'fsync', 'close', 'rename'] as const)(
    'leaves the old file alone when %s fails',
    (call) => {
      const { files, ops } = folder(call);
      expect(replaceWhole(REPLACEMENT, 'beside', ops).ok).toBe(false);
      expect([...files]).toEqual([['settings', OLD]]);
    },
  );

  it('names the file to delete when it cannot be removed', () => {
    const { ops } = folder('write', 'unlink');
    const result = replaceWhole(REPLACEMENT, 'beside', ops);
    expect(result.ok ? '' : result.error.message).toContain('beside must be deleted');
  });
});
