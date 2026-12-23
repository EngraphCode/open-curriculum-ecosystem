import { typeSafeKeys } from '@oaknational/type-helpers';

/**
 * The grammar of `merge-bot pull-request` as data: the closed verb set, the
 * value flags each verb takes, and the typed request each verb parses to.
 * `pull-request-args.ts` reads argv against it; `pull-request-usage.ts`
 * says it to a reader; `pull-request-cli.ts` dispatches on the request.
 */

/** The flags that take a value, by verb; `--json` is the one bare flag and every verb takes it. */
export const VALUE_FLAGS = {
  open: ['--branch', '--title', '--body-file'],
  comment: ['--pr', '--body-file'],
  reply: ['--pr', '--comment', '--body-file'],
  resolve: ['--pr', '--thread'],
  ready: ['--pr'],
  'request-review': ['--pr'],
  close: ['--pr', '--reason-file'],
  'local-review': ['--pr', '--reviewer', '--commit', '--file'],
  'dispatch-workflow': ['--workflow'],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** A verb of the command, derived from the flag table so there is one source. */
export type PullRequestVerb = keyof typeof VALUE_FLAGS;

/** Every verb, read from the flag table, in the order the usage text lists them. */
export const PULL_REQUEST_VERBS: readonly PullRequestVerb[] = typeSafeKeys(VALUE_FLAGS);

/** The typed request one invocation makes, one shape per verb. */
export type PullRequestRequest =
  | {
      readonly verb: 'open';
      readonly branch: string;
      readonly title: string;
      readonly bodyFile: string;
      readonly json: boolean;
    }
  | {
      readonly verb: 'comment';
      readonly pr: number;
      readonly bodyFile: string;
      readonly json: boolean;
    }
  | {
      readonly verb: 'reply';
      readonly pr: number;
      readonly comment: number;
      readonly bodyFile: string;
      readonly json: boolean;
    }
  | {
      readonly verb: 'resolve';
      readonly pr: number;
      readonly thread: string;
      readonly json: boolean;
    }
  | { readonly verb: 'ready'; readonly pr: number; readonly json: boolean }
  | { readonly verb: 'request-review'; readonly pr: number; readonly json: boolean }
  | {
      readonly verb: 'close';
      readonly pr: number;
      readonly reasonFile: string;
      readonly json: boolean;
    }
  | {
      readonly verb: 'local-review';
      readonly pr: number;
      /** The reviewer's name, a lowercase slug (`code-expert`). */
      readonly reviewer: string;
      /** The full sha of the commit the reviewer read. */
      readonly commit: string;
      /** The report's path; the report is read and checked before the mint. */
      readonly file: string;
      readonly json: boolean;
    }
  | {
      readonly verb: 'dispatch-workflow';
      /** The workflow file's name as given; its shape is the verb's own check, before the mint. */
      readonly workflow: string;
      readonly json: boolean;
    };
