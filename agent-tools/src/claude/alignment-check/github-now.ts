/**
 * What GitHub holds of one repository at this moment: its branches and its open pull requests.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import { type CommandContext, git, linesOf, look, type LookContext } from './look.js';

/** The most open pull requests of one repository that are listed. */
const LISTED = 200;

const HEADS = 'refs/heads/';

const openSchema = z.array(
  z.object({
    number: z.number().int(),
    isDraft: z.boolean(),
    author: z.object({ login: z.string() }),
    headRefName: z.string(),
    isCrossRepository: z.boolean(),
  }),
);

/** The branches of a repository on GitHub. */
export interface HeadsOnGitHub {
  /** Absent where GitHub names none, as in an empty repository. */
  readonly defaultBranch: string | undefined;
  readonly branches: readonly string[];
  /** The commits at the heads of the branches, each once. */
  readonly commits: readonly string[];
}

/** The open pull requests of a repository. */
export interface OpenPullRequests {
  readonly items: readonly { readonly name: string; readonly note: string }[];
  /** The repository's own branches that they are for, or why these are not all known. */
  readonly branches: Result<ReadonlySet<string>, string>;
}

/** Ask GitHub for the branches that it has now. */
export async function headsOnGitHub(
  folder: string,
  context: CommandContext,
): Promise<Result<HeadsOnGitHub, string>> {
  const printed = await git(
    folder,
    ['ls-remote', '--symref', 'origin', 'HEAD', `${HEADS}*`],
    context,
  );
  if (!printed.ok) {
    return printed;
  }
  const refs = linesOf(printed.value).map((line) => {
    const [value = '', name = ''] = line.split('\t');
    return { value, name };
  });
  const heads = refs.filter(({ name }) => name.startsWith(HEADS));
  const pointer = `ref: ${HEADS}`;
  return ok({
    defaultBranch: refs
      .find(({ value, name }) => name === 'HEAD' && value.startsWith(pointer))
      ?.value.slice(pointer.length),
    branches: heads.map(({ name }) => name.slice(HEADS.length)),
    commits: [...new Set(heads.map(({ value }) => value))],
  });
}

/** List the open pull requests, drafts included, whoever opened them. */
export async function openPullRequests(
  repository: string,
  context: LookContext,
): Promise<Result<OpenPullRequests, string>> {
  const printed = await look(
    'gh',
    [
      'pr',
      'list',
      '--repo',
      repository,
      '--state',
      'open',
      '--limit',
      String(LISTED),
      '--json',
      'number,isDraft,author,headRefName,isCrossRepository',
    ],
    context,
  );
  if (!printed.ok) {
    return printed;
  }
  const parsed = openSchema.safeParse(parseJsonLine(printed.value));
  if (!parsed.success) {
    return err('gh printed something that is no list of open pull requests');
  }
  const own = parsed.data.filter((request) => !request.isCrossRepository);
  return ok({
    items: parsed.data.map(({ number, author, isDraft }) => ({
      name: `${repository}#${String(number)}`,
      note: `by ${author.login}${isDraft ? ' (draft)' : ''}`,
    })),
    branches:
      parsed.data.length >= LISTED
        ? err(
            `only the first ${String(LISTED)} open pull requests were listed, and there may be more`,
          )
        : ok(new Set(own.map(({ headRefName }) => headRefName))),
  });
}
