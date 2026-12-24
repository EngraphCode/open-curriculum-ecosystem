/**
 * The settings file on disk.
 *
 * @packageDocumentation
 */

import { readFileSync, realpathSync, statSync } from 'node:fs';

import { err, ok, type Result } from '@oaknational/result';

import { nodeOwnerOnlyWriteOps } from '../mcp-conformance/owner-only-write-ops.js';
import { type SettingsFile } from './command.js';
import { replaceWhole } from './replace-whole.js';

const PERMISSION_BITS = 0o777;

/** The file at `path`; if that is a link, the file it leads to. */
export function nodeSettingsFile(path: string): SettingsFile {
  return {
    read: () => readText(path, 'the settings file'),
    replace: (before, after) => {
      const now = readText(path, 'the settings file');
      if (!now.ok) {
        return now;
      }
      if (now.value !== before) {
        return err(new Error('the settings file was changed meanwhile: run the command again'));
      }
      const target = existingFile(path);
      return target.ok
        ? replaceWhole(
            { ...target.value, text: after },
            `${target.value.path}.${String(process.pid)}.tmp`,
            nodeOwnerOnlyWriteOps,
          )
        : target;
    },
  };
}

function existingFile(path: string): Result<{ path: string; mode: number }, Error> {
  try {
    const target = realpathSync(path);
    return ok({ path: target, mode: statSync(target).mode & PERMISSION_BITS });
  } catch {
    return err(new Error('the settings file is no longer there'));
  }
}

/** A file's text. The error names the file by what it is, and says nothing of its content. */
export function readText(path: string, what: string): Result<string, Error> {
  try {
    return ok(readFileSync(path, 'utf8'));
  } catch {
    return err(new Error(`${what} is not there or cannot be read`));
  }
}
