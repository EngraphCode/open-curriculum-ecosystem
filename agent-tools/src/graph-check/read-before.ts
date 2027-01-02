/**
 * Reads the files of the commit to compare with.
 *
 * One that cannot be read there must not hold back the branch that mends it, nor let that branch lose what the file held.
 * So its newest older version that can be read stands in its place. It is told in every case, and blocks only where it is
 * not known which version that is, since what a newer one held could then be lost unseen.
 *
 * @packageDocumentation
 */

import { readFiles } from './read-files.js';
import type { ReadFile } from './read-turtle.js';
import {
  OWN_RULES,
  type Finding,
  type OlderVersion,
  type RefusedFile,
  type TextFile,
} from './types.js';

/** The files that the rules compare with, and what is told of those that could not be read. */
export interface ReadBefore {
  readonly files: readonly ReadFile[];
  readonly findings: readonly Finding[];
}

/** What stands in the place of a file that cannot be read, how grave that is, and what to say of it. */
interface Settled {
  readonly file: ReadFile;
  readonly severity: Finding['severity'];
  readonly says: string;
}

const NO_HISTORY: readonly OlderVersion[] = [{ unknown: 'none was given to look in.' }];

/** A commit as a person reads it. */
export const shortId = (commit: string): string => commit.slice(0, 9);

/** Let an older version stand in the place of a file. It may not be the newest where a newer one is unknown. */
const inPlace = (file: ReadFile, commit: string, unknown: string | undefined): Settled =>
  unknown === undefined
    ? {
        file,
        severity: 'warning',
        says: `What is compared is its newest version that can be read, of the commit ${commit}.`,
      }
    : {
        file,
        severity: 'error',
        says: `What is compared is its version of the commit ${commit}. A newer one could not be had, and what that one held could be lost unseen: ${unknown}`,
      };

/** Find what to compare with in the place of a file that cannot be read, in its versions, newest first. */
async function settle(file: ReadFile, versions: Iterable<OlderVersion>): Promise<Settled> {
  let unknown: string | undefined;
  for (const version of versions) {
    if ('unknown' in version) {
      unknown ??= version.unknown;
      continue;
    }
    const [read] = await readFiles([version.file]);
    if (read !== undefined && read.notRead === undefined) {
      return inPlace(read, shortId(version.commit), unknown);
    }
  }
  return unknown === undefined
    ? {
        file,
        severity: 'warning',
        says: 'No version at this path can be read, so nothing was compared for it.',
      }
    : {
        file,
        severity: 'error',
        says: `It is not known whether an older version of it can be read: ${unknown}`,
      };
}

/**
 * Read each file of the commit, or what stands in its place.
 *
 * @param olderOf - gives the versions of a path, newest first. It is asked only of a file that cannot be read.
 */
export async function readBefore(
  given: readonly (TextFile | RefusedFile)[],
  olderOf: (path: string) => Iterable<OlderVersion> = () => NO_HISTORY,
): Promise<ReadBefore> {
  const files: ReadFile[] = [];
  const findings: Finding[] = [];
  for (const file of await readFiles(given)) {
    const { path, notRead: why } = file;
    if (why === undefined) {
      files.push(file);
      continue;
    }
    const settled = await settle(file, olderOf(path));
    files.push(settled.file);
    findings.push({
      rule: OWN_RULES.fileNotRead,
      severity: settled.severity,
      subject: path,
      files: [path],
      message: `At the commit to compare with, this file could not be read. ${settled.says} Why it could not be read: ${why}`,
    });
  }
  return { files, findings };
}
