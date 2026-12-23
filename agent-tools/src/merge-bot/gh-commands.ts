import type { TokenScopeName } from './token-scopes.js';

/**
 * The gh commands `merge-bot gh` runs as the bot: a closed list, each with
 * the scope its token is minted at and a closed list of its options. The
 * options are listed as well as the commands because an allowed command has
 * options that do something else. `--jq` can read gh's environment, which
 * holds the token; `--web` and `--editor` start another program;
 * `--delete-branch` deletes; `--admin` passes over the rules.
 *
 * @packageDocumentation
 */

/**
 * What an option's value may be: any text; a branch; the path of a file sent
 * whole; a list of field names; a full commit id; or no value at all.
 */
export type OptionKind = 'text' | 'branch' | 'file' | 'fields' | 'commit' | 'switch';

/** One gh command, and what of it may be asked for. */
export interface GhCommand {
  /** The scope the token is minted at, and no wider. */
  readonly scope: TokenScopeName;
  /** Whether the command names a pull request, by its number. */
  readonly numbered: boolean;
  /** The options it may carry, by their long names. */
  readonly options: Readonly<Record<string, OptionKind>>;
  /** The options it must carry. */
  readonly required: readonly string[];
  /** The command that does this in the clone's own repository, where there is one. */
  readonly ownCommand?: string;
}

const PULL_REQUEST = 'pnpm agent-tools merge-bot pull-request';

/** What does a Copilot review request in the clone's own repository. */
export const COPILOT_REVIEW_COMMAND = `${PULL_REQUEST} request-review`;

export const GH_COMMANDS = {
  'pr view': {
    scope: 'pull-request-conversation',
    numbered: true,
    options: { '--json': 'fields', '--comments': 'switch' },
    required: [],
  },
  /**
   * `--head` is required because gh offers to push the current branch
   * without it, and `--base` because gh would then read one from the local
   * clone's git configuration. GitHub reads the head branch to open the pull
   * request, so the token needs `contents`; `pull-request-merge` is the
   * narrowest scope that holds it beside `pull_requests`.
   */
  'pr create': {
    scope: 'pull-request-merge',
    numbered: false,
    options: {
      '--base': 'branch',
      '--head': 'branch',
      '--title': 'text',
      '--body-file': 'file',
      '--draft': 'switch',
      '--label': 'text',
      '--reviewer': 'text',
    },
    required: ['--base', '--head', '--title'],
    ownCommand: `${PULL_REQUEST} open`,
  },
  'pr edit': {
    scope: 'pull-request-conversation',
    numbered: true,
    options: {
      '--title': 'text',
      '--body-file': 'file',
      '--add-label': 'text',
      '--remove-label': 'text',
      '--add-reviewer': 'text',
      '--remove-reviewer': 'text',
    },
    required: [],
  },
  'pr comment': {
    scope: 'pull-request-conversation',
    numbered: true,
    options: { '--body-file': 'file' },
    required: ['--body-file'],
    ownCommand: `${PULL_REQUEST} comment`,
  },
  'pr ready': {
    scope: 'pull-request-conversation',
    numbered: true,
    options: {},
    required: [],
    ownCommand: `${PULL_REQUEST} ready`,
  },
  /** The merge names its method and the head it was judged at, so a later push is not merged with it. */
  'pr merge': {
    scope: 'pull-request-merge',
    numbered: true,
    options: { '--merge': 'switch', '--match-head-commit': 'commit' },
    required: ['--merge', '--match-head-commit'],
    ownCommand: 'pnpm agent-tools merge-bot merge',
  },
} as const satisfies Readonly<Record<string, GhCommand>>;

/** The name of a command on the list. */
export type GhCommandName = keyof typeof GH_COMMANDS;
