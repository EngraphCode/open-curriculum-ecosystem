/**
 * Finds the files of a repository that some globs name, as they are now and as they were at a commit.
 *
 * Both are found by the same globs, each from the root of the repository, among the files that git knows or could
 * take. So a file that git ignores is not found.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { collect, err, map, ok, type Result } from '@oaknational/result';

import { resolveRefToCommitSha, type GitRunner } from '../coordination/git.js';
import { fileNotRead } from './read-files.js';
import { OWN_RULES, type Finding, type TextFile } from './types.js';

/** The files of a disk. */
export interface Disk {
  /** The path of every file under a folder, each from that folder. */
  readonly list: (folder: string) => Promise<Result<readonly string[], Error>>;
  /** What a file holds. `missing` where there is no such file. */
  readonly read: (path: string) => Promise<Result<string, Error | 'missing'>>;
}

/** Where to look, for what, and with what. */
export interface Search {
  /** The root of the repository. */
  readonly top: string;
  readonly globs: readonly string[];
  /** The commit or branch to compare with. */
  readonly against: string;
  readonly runGit: GitRunner;
  readonly disk: Disk;
}

/** What the globs find, now and then. */
interface Found {
  readonly files: readonly TextFile[];
  readonly before: readonly TextFile[];
  /** Each file that could not be read, and each glob that finds no file. */
  readonly faults: readonly Finding[];
}

const split = (printed: string): readonly string[] => printed.split('\0').filter(Boolean);

const globFindsNothing = (glob: string): Finding => ({
  rule: OWN_RULES.globFindsNothing,
  severity: 'error',
  subject: glob,
  files: [],
  message:
    'No file has such a path, so nothing was checked for it. Mend the glob, which starts at the root of the repository, or leave it out.',
});

/** Read the files that the globs find now. One that git knows and that is gone from the disk is not there. */
async function findNow(
  { top, disk }: Search,
  paths: readonly string[],
): Promise<Omit<Found, 'before'>> {
  const files: TextFile[] = [];
  const faults: Finding[] = [];
  for (const path of paths) {
    const text = await disk.read(posix.join(top, path));
    if (text.ok) {
      files.push({ path, text: text.value });
    } else if (text.error !== 'missing') {
      faults.push(fileNotRead(path, text.error.message));
    }
  }
  return { files, faults };
}

/** The files of a commit that are files, and no links, by what `git ls-tree -z` prints of them. */
const filesIn = (printed: string): readonly string[] =>
  split(printed)
    .filter((line) => line.startsWith('100'))
    .map((line) => line.slice(line.indexOf('\t') + 1));

/** Read what the globs find at the commit. What has not changed since is as it is now, and git is not asked for it. */
function findThen(
  { top, against, runGit }: Search,
  isWanted: (path: string) => boolean,
  now: readonly TextFile[],
): Result<readonly TextFile[], Error> {
  const commit = resolveRefToCommitSha({ ref: against, cwd: top, runGit });
  if (!commit.ok) {
    return commit;
  }
  const listed = map(runGit(['ls-tree', '-r', '-z', '--full-tree', commit.value], top), (printed) =>
    filesIn(printed).filter(isWanted),
  );
  const changed = runGit(['diff', '--name-only', '--no-renames', '-z', commit.value], top);
  if (!listed.ok) {
    return listed;
  }
  if (!changed.ok) {
    return changed;
  }
  const hasChanged = new Set(split(changed.value));
  const same = new Map(
    now.filter(({ path }) => !hasChanged.has(path)).map(({ path, text }) => [path, text]),
  );
  return collect(
    listed.value.map((path) => {
      const known = same.get(path);
      const text =
        known === undefined ? runGit(['show', `${commit.value}:${path}`], top) : ok(known);
      return map(text, (held) => ({ path, text: held }));
    }),
  );
}

/** Find the files that the globs name. An error is given only where git gives no answer. */
export async function findFiles(search: Search): Promise<Result<Found, Error>> {
  const { top, globs, runGit } = search;
  const isWanted = (path: string) => globs.some((glob) => posix.matchesGlob(path, glob));
  const listed = map(
    runGit(['ls-files', '-z', '--cached', '--others', '--exclude-standard'], top),
    (printed) => [...new Set(split(printed))].filter(isWanted),
  );
  if (!listed.ok) {
    return listed;
  }
  const { files, faults } = await findNow(search, listed.value);
  const there = [...files, ...faults.map(({ subject }) => ({ path: subject }))];
  const empty = globs.filter((glob) => !there.some(({ path }) => posix.matchesGlob(path, glob)));
  return map(findThen(search, isWanted, files), (before) => ({
    files,
    before,
    faults: [...faults, ...empty.map(globFindsNothing)],
  }));
}

const isOfOntology = (path: string): boolean =>
  /\.(?:ttl|rq)$/u.test(path) && !path.startsWith('cases/');

/** Read the files of an ontology, but for its cases. */
export async function readOntologyFolder(
  folder: string,
  disk: Disk,
): Promise<Result<readonly TextFile[], Error>> {
  const listed = await disk.list(folder);
  if (!listed.ok) {
    return listed;
  }
  const files: TextFile[] = [];
  for (const path of listed.value
    .filter(isOfOntology)
    .toSorted((one, other) => one.localeCompare(other))) {
    const text = await disk.read(posix.join(folder, path));
    if (!text.ok) {
      return err(text.error === 'missing' ? new Error(`${path} is gone.`) : text.error);
    }
    files.push({ path, text: text.value });
  }
  return ok(files);
}
