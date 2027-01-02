import { withSlashes } from '../core/path-separators.js';

/**
 * What the policy's list of the files that no subagent changes holds against one
 * path, by its text alone.
 *
 * @packageDocumentation
 */

/** Why a subagent may not act at a path. */
export interface ProtectedFinding {
  /**
   * `listed`: the path is on the list. `held`: it is a folder that holds an entry of the list.
   * `found`: a search whose files are edited can find an entry of the list.
   * `unplaced`: it has a name of the list, or none that can be told, and nobody can say where it lies.
   */
  readonly kind: 'listed' | 'held' | 'found' | 'unplaced';
  /** The path from the top of its checkout, or the entry that the folder holds or the search finds. */
  readonly name: string;
}

/** Whether one part of a path, in which `*` stands for any text, names a part of an entry. */
function partMeets(part: string, name: string): boolean {
  // A shell's `*` stands for no name that begins with a dot.
  if (!part.includes('*') || (name.startsWith('.') && !part.startsWith('.'))) {
    return part === name;
  }
  const [first = '', ...rest] = part.split('*');
  const last = rest.pop() ?? '';
  const left = rest.reduce<string | undefined>(
    (text, piece) =>
      text?.includes(piece) ? text.slice(text.indexOf(piece) + piece.length) : undefined,
    name.startsWith(first) ? name.slice(first.length) : undefined,
  );
  return left?.endsWith(last) === true;
}

/** What one entry of the list holds against a path, both from the top of a checkout. */
function entryAgainst(name: string, entry: string): ProtectedFinding | undefined {
  const parts = name.toLowerCase().split('/').filter(Boolean);
  const wanted = entry.toLowerCase().split('/').filter(Boolean);
  const shared = Math.min(parts.length, wanted.length);
  if (!wanted.slice(0, shared).every((part, index) => partMeets(parts[index] ?? '', part))) {
    return undefined;
  }
  if (parts.length < wanted.length) {
    return { kind: 'held', name: entry };
  }
  // `*/dist` is not in `AGENTS.md`: a file holds nothing.
  const inFile = parts.length > wanted.length && !entry.endsWith('/');
  return inFile && parts[shared - 1]?.includes('*') ? undefined : { kind: 'listed', name };
}

/** What the list holds against a path from the top of a checkout. */
export function listAgainst(name: string, paths: readonly string[]): ProtectedFinding | undefined {
  // A shell's `**` also stands for no folder at all.
  const readings = [name, name.replaceAll('**/', '')];
  const found = paths.flatMap(
    (entry) => readings.map((reading) => entryAgainst(reading, entry)).find(Boolean) ?? [],
  );
  return found.some(({ kind }) => kind === 'listed') ? { kind: 'listed', name } : found[0];
}

/** The part of a path that reads as an entry of the list, for a path whose checkout cannot be told. */
export function unplacedName(path: string, paths: readonly string[]): ProtectedFinding | undefined {
  const name = withSlashes(path);
  const parts = `/${name.toLowerCase()}/`;
  const start = paths
    .map((entry) => parts.indexOf(`/${entry.toLowerCase().replace(/\/$/u, '')}/`))
    .find((at) => at >= 0);
  // Counted in whole parts: a letter's lower case can be longer than the letter.
  const from = start === undefined ? -1 : parts.slice(0, start).split('/').length - 1;
  return from === -1
    ? undefined
    : { kind: 'unplaced', name: name.split('/').slice(from).join('/') };
}
