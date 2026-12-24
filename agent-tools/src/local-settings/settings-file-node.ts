/**
 * The settings file on disk.
 *
 * @packageDocumentation
 */

import { fsyncSync, readFileSync, realpathSync, statSync } from 'node:fs';

import { err, ok, type Result } from '@oaknational/result';

import { attempt } from '../core/attempt.js';
import { nodeOwnerOnlyWriteOps } from '../mcp-conformance/owner-only-write-ops.js';
import { type SettingsFile } from './command.js';
import { decodeText } from './decode-text.js';
import { replaceWhole, type ReplaceOps } from './replace-whole.js';

const PERMISSION_BITS = 0o777;
const SETTINGS_FILE = '.claude/settings.local.json';

const nodeReplaceOps: ReplaceOps = { ...nodeOwnerOnlyWriteOps, fsync: fsyncSync };

/** The file at `path`; if that is a link, the file it leads to. */
export function nodeSettingsFile(path: string): SettingsFile {
  return {
    path,
    read: () => readText(path, SETTINGS_FILE),
    replace: (before, after) => {
      const now = readText(path, SETTINGS_FILE);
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
            nodeReplaceOps,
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
  const bytes = attempt(() => readFileSync(path));
  return bytes.ok
    ? decodeText(bytes.value, what)
    : err(new Error(`${what} is not there or cannot be read`));
}
