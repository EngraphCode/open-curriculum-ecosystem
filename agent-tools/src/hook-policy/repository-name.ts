/** The host of a GitHub address, with what can stand before it. */
const GITHUB_HOST = /^(?:[a-z+]+:\/\/)?(?:[^@/]+@)?(?:www\.)?github\.com[/:]/u;

/**
 * The repository that an address names, as `<owner>/<name>` in lower case, since
 * GitHub reads names without regard to case: an address of the web or of git, one
 * with the host before the name, or the name alone; what follows the name is left out.
 */
export function repositoryNamed(address: string): string {
  const path = address.toLowerCase().replace(GITHUB_HOST, '').replace(/^\/+/u, '');
  const [owner = '', name = ''] = path.split(/[/?#]/u);
  return `${owner}/${name.replace(/\.git$/u, '')}`;
}
