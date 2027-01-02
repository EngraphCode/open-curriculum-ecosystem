/**
 * Finds the files of a repository that some globs name, as they are now and as they were at a commit.
 *
 * Both are found by the same globs, each from the root of the repository, among the files that git knows or could
 * take. So a file that git ignores is not found. A name that begins with a dot is found like any other. It also gives
 * the older versions of one path, for a file that cannot be read at the commit.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, map, ok, type Result } from '@oaknational/result';

import { resolveRefToCommitSha, type GitRunner } from '../coordination/git.js';
import { olderVersions } from './older-versions.js';
import {
  OWN_RULES,
  type Finding,
  type OlderVersion,
  type RefusedFile,
  type TextFile,
} from './types.js';

/** A file, or a link to one or to a folder. */
interface Listed {
  readonly path: string;
  readonly isLink: boolean;
}

/** The files of a disk. */
export interface Disk {
  /** Every file and every link under a folder, each with its path from that folder. */
  readonly list: (folder: string) => Promise<Result<readonly Listed[], Error>>;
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
export interface Found {
  readonly files: readonly (TextFile | RefusedFile)[];
  readonly before: readonly (TextFile | RefusedFile)[];
  /** The versions of a path, from the one at the commit to the first, newest first. git is asked as they are taken. */
  readonly olderOf: (path: string) => Iterable<OlderVersion>;
  /** Every file and every link of the checkout, whatever the globs are, but for those that git ignores. */
  readonly there: readonly string[];
  /** The same at the commit. */
  readonly thereBefore: readonly string[];
  /** The whole id of the commit to compare with. */
  readonly commit: string;
  /** Each glob that finds no file. */
  readonly faults: readonly Finding[];
}

/** Why a link is not read: what it leads to would be read as two files. */
export const IS_LINK = 'it is a link. Name the file that it leads to.';

/** A dot in the eyes of a glob: `*` and `**` pass over a name that begins with a real one. */
const DOT = '\u{e000}';

const matches = (path: string, glob: string): boolean =>
  posix.matchesGlob(path.replaceAll('.', DOT), glob.replaceAll('.', DOT));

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
async function findNow({ top, disk }: Search, paths: readonly string[]): Promise<Found['files']> {
  const files: (TextFile | RefusedFile)[] = [];
  for (const path of paths) {
    const text = await disk.read(posix.join(top, path));
    if (text.ok) {
      files.push({ path, text: text.value });
    } else if (text.error !== 'missing') {
      files.push({ path, refused: text.error.message });
    }
  }
  return files;
}

/** The files and the links of a commit, by what `git ls-tree -z` prints of them. */
const filesIn = (printed: string): readonly Listed[] =>
  split(printed)
    .filter((line) => /^1[02]0/u.test(line))
    .map((line) => ({
      path: line.slice(line.indexOf('\t') + 1),
      isLink: line.startsWith('120'),
    }));

/** Read what stood at a path at a commit. `undefined` where neither a file nor a link did. */
function readAt(
  { top, runGit }: Search,
  commit: string,
  path: string,
): Result<TextFile | RefusedFile | undefined, Error> {
  const listed = map(runGit(['ls-tree', '-z', '--full-tree', commit, '--', path], top), filesIn);
  if (!listed.ok) {
    return listed;
  }
  const [file] = listed.value;
  if (file === undefined) {
    return ok(undefined);
  }
  return file.isLink
    ? ok({ path, refused: IS_LINK })
    : map(runGit(['show', `${commit}:${path}`], top), (text) => ({ path, text }));
}

/** Read what the globs find at the commit. What has not changed since is as it is now, and git is not asked for it. */
function findThen(
  search: Search,
  isWanted: (path: string) => boolean,
  now: Found['files'],
): Result<Pick<Found, 'before' | 'olderOf' | 'thereBefore' | 'commit'>, Error> {
  const { top, against, runGit } = search;
  const commit = resolveRefToCommitSha({ ref: against, cwd: top, runGit });
  if (!commit.ok) {
    return commit;
  }
  const listed = map(runGit(['ls-tree', '-r', '-z', '--full-tree', commit.value], top), filesIn);
  const changed = runGit(['diff', '--name-only', '--no-renames', '-z', commit.value], top);
  if (!listed.ok) {
    return listed;
  }
  if (!changed.ok) {
    return changed;
  }
  const hasChanged = new Set(split(changed.value));
  const same = new Map(
    now.flatMap((file) =>
      'text' in file && !hasChanged.has(file.path) ? [[file.path, file]] : [],
    ),
  );
  const readThen = (path: string): TextFile | RefusedFile => {
    const text = runGit(['show', `${commit.value}:${path}`], top);
    return text.ok ? { path, text: text.value } : { path, refused: text.error.message };
  };
  return ok({
    commit: commit.value,
    before: listed.value
      .filter(({ path }) => isWanted(path))
      .map(({ path, isLink }) =>
        isLink ? { path, refused: IS_LINK } : (same.get(path) ?? readThen(path)),
      ),
    olderOf: olderVersions(commit.value, {
      ask: (args) => runGit(args, top),
      readAt: (older, path) => readAt(search, older, path),
    }),
    thereBefore: listed.value.map(({ path }) => path),
  });
}

/**
 * What is there, of the paths that git lists, which are none that it ignores: not what is gone from the disk, nor
 * another repository inside this one, which git lists by its folder alone, with a slash at its end.
 *
 * `git ls-files --deleted` would leave out a file whose place a folder has taken. `git diff-files` names it.
 */
function thereNow(
  { top, runGit }: Search,
  paths: readonly string[],
): Result<readonly string[], Error> {
  return map(runGit(['diff-files', '--name-only', '--diff-filter=D', '-z'], top), (printed) => {
    const gone = new Set(split(printed));
    return paths.filter((path) => !gone.has(path) && !path.endsWith('/'));
  });
}

/**
 * Find the files that the globs name, and say what is there beside them. An error is given only where git gives no
 * answer.
 */
export async function findFiles(search: Search): Promise<Result<Found, Error>> {
  const { top, globs, runGit } = search;
  const isWanted = (path: string) => globs.some((glob) => matches(path, glob));
  const listed = map(
    runGit(['ls-files', '-z', '--cached', '--others', '--exclude-standard'], top),
    (printed) => [...new Set(split(printed))],
  );
  if (!listed.ok) {
    return listed;
  }
  const there = thereNow(search, listed.value);
  if (!there.ok) {
    return there;
  }
  const files = await findNow(search, listed.value.filter(isWanted));
  const empty = globs.filter((glob) => !files.some(({ path }) => matches(path, glob)));
  return map(findThen(search, isWanted, files), (then) => ({
    files,
    there: there.value,
    ...then,
    faults: empty.map(globFindsNothing),
  }));
}

const isOfOntology = (path: string): boolean =>
  /\.(?:ttl|rq)$/u.test(path) && !path.startsWith('cases/');

/** Read the files of an ontology, but for its cases. A link is refused: a rule behind it would be passed over. */
export async function readOntologyFolder(
  folder: string,
  disk: Disk,
): Promise<Result<readonly TextFile[], Error>> {
  const listed = await disk.list(folder);
  if (!listed.ok) {
    return listed;
  }
  const link = listed.value.find(({ path, isLink }) => isLink && !path.startsWith('cases/'));
  if (link !== undefined) {
    return err(new Error(`${link.path} is a link. Put the file or the folder itself there.`));
  }
  const files: TextFile[] = [];
  for (const path of listed.value
    .map((file) => file.path)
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
