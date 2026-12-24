/**
 * Pure helpers for the private-workspace-link check.
 *
 * @remarks
 * A link to a page in a private workspace tells a reader of a public
 * repository that the page exists and where it is, so tracked content carries
 * none. Notion serves workspace pages from `app.notion.com` and `notion.so`,
 * and those are the hosts the check refuses. `developers.notion.com` holds
 * public API documentation, so a link to it passes.
 *
 * @packageDocumentation
 */

/** Hosts that serve private workspace pages. */
const WORKSPACE_HOST = /\b(?:app\.notion\.com|(?:www\.)?notion\.so)\b/i;

/** One line that links to a private workspace, anchored for the report. */
export interface PrivateWorkspaceLink {
  readonly path: string;
  readonly line: number;
}

/**
 * Find the lines of one tracked file that name a private workspace host.
 *
 * @param path - Repo-relative path (report anchoring only).
 * @param content - The file's text content.
 * @param exemptPaths - Paths the check does not scan: exactly its own
 *   implementation and tests, which must name the hosts to exist. The list is
 *   caller-supplied and visible at the call site.
 */
export function findPrivateWorkspaceLinks(
  path: string,
  content: string,
  exemptPaths: ReadonlySet<string>,
): PrivateWorkspaceLink[] {
  if (exemptPaths.has(path)) {
    return [];
  }
  const links: PrivateWorkspaceLink[] = [];
  content.split('\n').forEach((lineText, index) => {
    if (WORKSPACE_HOST.test(lineText)) {
      links.push({ path, line: index + 1 });
    }
  });
  return links;
}
