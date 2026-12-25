import { readingsOf } from './command-place.js';
import type { Search } from './file-search.js';
import type { FindProtected } from './protected-files.js';

/**
 * Whether a search can find one of the policy's protected files, judged by where
 * it looks and by the names it keeps to and leaves out. Nothing is searched.
 *
 * @packageDocumentation
 */

/** The types of the files on the list, by the ends of their names and as `rg -t` names them. */
const LISTED_TYPES: ReadonlySet<string> = new Set(['md', 'markdown', 'json', 'yml', 'yaml']);

/** Whether a name can only be that of a file of a type that no listed file has. */
function isOfOtherType(name: string): boolean {
  if (/(?:^|[*/])package\.json$/u.test(name)) {
    return true;
  }
  const types = /[^/]\.(\w+|\{[\w,]+\})$/u.exec(name)?.[1];
  return types?.split(/[{},]/u).some((type) => LISTED_TYPES.has(type)) === false;
}

/** The folder, or the file, that a name with wildcards starts from. */
function startOf(name: string): string {
  const wild = name.search(/[*?[{]/u);
  return wild === -1 ? name : name.slice(0, name.lastIndexOf('/', wild) + 1);
}

/** One name read from another. */
function under(place: string, name: string): string {
  return name.startsWith('/') ? name : `${place}/${name}`;
}

/** Whether a name that a search leaves out, read from one of these places, takes a whole entry with it. */
function leavesOut(
  name: string,
  entry: string,
  { folder, places }: Search,
  findProtected: FindProtected,
): boolean {
  return ['.', ...places.filter((place) => place.startsWith('/'))]
    .flatMap((root) => readingsOf(under(root, name.replace(/\/\*{0,2}$/u, '')), folder))
    .some((path) => {
      const finding = findProtected(path, [entry], 'remove');
      return finding?.kind === 'held' || finding?.name === entry.replace(/\/$/u, '');
    });
}

/** A protected file or folder that the search can find. */
export function reachedBy(
  search: Search,
  paths: readonly string[],
  findProtected: FindProtected,
): string | undefined {
  const without = search.without.map((name) => name.replace(/^(?:\.|\*{1,2})\//u, ''));
  const left = paths.filter(
    (entry) =>
      !(without.includes('*.md') && entry.endsWith('.md')) &&
      !without.some((name) => leavesOut(name, entry, search, findProtected)),
  );
  const only = search.only.length === 0 ? [''] : search.only;
  const starts = search.places
    .filter((place) => !isOfOtherType(place))
    .flatMap((place) =>
      only
        .filter((name) => !isOfOtherType(name))
        .map((name) => under(startOf(place) || '.', startOf(name))),
    );
  for (const start of starts.flatMap((name) => readingsOf(name, search.folder))) {
    const finding = findProtected(start, left, 'remove');
    if (finding !== undefined) {
      return finding.name;
    }
  }
  return undefined;
}
