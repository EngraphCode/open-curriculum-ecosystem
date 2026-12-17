/**
 * Whether a pull request is a Markdown-only change, computed from the paths
 * it changes and never declared by its author.
 *
 * A Markdown-only change is one where every changed path is a Markdown file
 * (`.md`, case exact), at any depth. The CI workflow then runs only the gates
 * that check Markdown and skips the build-dependent ones. Everything else
 * runs every gate, conservatively: one path outside the definition makes the
 * whole change a code change.
 *
 * @packageDocumentation
 */

const MARKDOWN_SUFFIX = '.md';

function isMarkdownPath(path: string): boolean {
  const segments = path.split('/');
  if (segments.some((segment) => segment === '' || segment === '.' || segment === '..')) {
    return false;
  }
  const filename = segments.at(-1) ?? '';
  return filename.length > MARKDOWN_SUFFIX.length && filename.endsWith(MARKDOWN_SUFFIX);
}

/**
 * True when the change is Markdown-only. An empty list is not: a change
 * whose paths could not be read must run every gate.
 */
export function isMarkdownOnlyChange(paths: readonly string[]): boolean {
  return paths.length > 0 && paths.every(isMarkdownPath);
}

/** The paths in `git diff --name-only -z` output: NUL-separated, so any byte a path may hold survives. */
export function parseChangedPaths(nulSeparated: string): readonly string[] {
  return nulSeparated.split('\0').filter((path) => path !== '');
}
