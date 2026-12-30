import { typeSafeEntries } from '@oaknational/type-helpers';

import { PULL_REQUEST_VERBS, VALUE_FLAGS, type PullRequestVerb } from './pull-request-request.js';

/**
 * The general help of `merge-bot`: one line for each action and each
 * `pull-request` verb, and how to ask for the full text, which each action
 * keeps in its own module.
 *
 * The action names are declared here and `cli.ts` types its dispatch table
 * over them; importing them from `cli.ts` would be an import cycle. A name
 * missing from either side, or extra on either, does not compile. A verb's
 * flags come from the grammar the parser reads, so its line follows it.
 */

/** One line of the list: what to type, and what it does. */
interface UsageLine {
  readonly form: string;
  readonly does: string;
}

const ACTION_LINES = {
  push: { form: 'push', does: "push this checkout's branch to GitHub; the hooks run" },
  'pull-request': {
    form: 'pull-request <verb>',
    does: 'open, comment on, review or close a pull request: verbs below',
  },
  merge: {
    form: 'merge --pr <n>',
    does: 'merge once checks and reviews have settled, or refuse',
  },
  gh: {
    form: 'gh -- <gh command>',
    does: 'run gh as the bot: a short list of commands, in any repository of the bot',
  },
  retire: {
    form: 'retire --branch <name>',
    does: 'delete a merged or abandoned branch, here and on GitHub',
  },
  'mint-token': {
    form: 'mint-token --scope <name>',
    does: 'print a short-lived token, for a GitHub call no action here makes',
  },
} as const satisfies Readonly<Record<string, UsageLine>>;

/** An action of the command. */
export type MergeBotAction = keyof typeof ACTION_LINES;

const VERB_DOES: Readonly<Record<PullRequestVerb, string>> = {
  open: 'open a draft',
  comment: 'comment on the conversation',
  reply: 'reply to a review comment',
  resolve: 'resolve a review thread',
  ready: 'mark a draft ready for review',
  'request-review': "ask GitHub's Copilot for a review",
  close: 'post the reason, then close',
  'local-review': "post a reviewer's report, which merge counts",
  'dispatch-workflow': 'run a workflow on the default branch',
};

/** The lines as two columns, the second starting where the longest form ends. */
function columns(lines: readonly UsageLine[]): string {
  const width = Math.max(...lines.map((line) => line.form.length));
  return lines.map((line) => `  ${line.form.padEnd(width)}  ${line.does}`).join('\n');
}

const ACTIONS_TEXT = columns(typeSafeEntries(ACTION_LINES).map(([, line]) => line));

const VERBS_TEXT = columns(
  PULL_REQUEST_VERBS.map((verb) => ({
    form: [verb, ...VALUE_FLAGS[verb]].join(' '),
    does: VERB_DOES[verb],
  })),
);

export const GENERAL_USAGE = `merge-bot <action> [flags]
Writes to GitHub as the bot, never as the signed-in person.

Actions:
${ACTIONS_TEXT}

merge-bot pull-request <verb>, where every flag shown is required and takes a value:
${VERBS_TEXT}

For the full help of one action, with its rules and its other flags:
  pnpm agent-tools merge-bot <action> --help
`;
