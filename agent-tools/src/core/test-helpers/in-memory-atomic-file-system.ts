/**
 * An in-memory {@link AtomicFileSystem} over literal texts and symbolic links,
 * for proving what a write leaves behind without a disk.
 *
 * A rename takes the place of whatever holds the new name, a link included, as
 * POSIX says. The fake is looser than the real operations, because it refuses
 * nothing. The real `writeSyncedFile` opens with `wx` and refuses a name that
 * exists, a link included, while this one writes to where the link leads, so a
 * caller that writes straight to a final name shows as a changed text elsewhere.
 * The real `link` refuses a new name that exists, and the real `link` and
 * `rename` refuse a missing old name; this one does not, so it proves no such
 * refusal.
 */
import { typeSafeEntries } from '@oaknational/type-helpers';

import type { AtomicFileSystem } from '../../collaboration-state/atomic-file.js';

export function inMemoryAtomicFileSystem(
  files: Readonly<Record<string, string>>,
  links: Readonly<Record<string, string>>,
): {
  readonly disk: AtomicFileSystem;
  /** The text read at a path, through a link that stands there. */
  readonly textAt: (path: string) => string | undefined;
} {
  const texts = new Map(typeSafeEntries(files));
  const targets = new Map(typeSafeEntries(links));
  const textAt = (path: string): string | undefined => texts.get(targets.get(path) ?? path);
  return {
    textAt,
    disk: {
      writeSyncedFile: async (path, text) => {
        texts.set(targets.get(path) ?? path, text);
      },
      link: async (existingPath, newPath) => {
        texts.set(newPath, textAt(existingPath) ?? '');
      },
      rename: async (oldPath, newPath) => {
        const text = textAt(oldPath) ?? '';
        targets.delete(newPath);
        texts.set(newPath, text);
        texts.delete(oldPath);
      },
      remove: async (path) => {
        targets.delete(path);
        texts.delete(path);
      },
      syncDirectory: async () => undefined,
    },
  };
}
