import { printable } from '../pr-watch/printable.js';

/**
 * The outcome of `merge-bot pull-request`, one shape per verb plus the typed
 * refusal, and how it is written. Pure. The outcome is a closed union with
 * no credential field anywhere in it, so no token can reach either stream
 * through the report. Only a write that landed and a typed refusal print an
 * outcome; an operational failure reports on stderr alone, as the push
 * action does.
 */

/** What a verb did, as the outcome object a machine reads under `--json`. */
export type PullRequestOutcome =
  | {
      readonly kind: 'opened';
      readonly number: number;
      readonly url: string;
      /** The labels on the new pull request, as GitHub answered; empty when the clone states none. */
      readonly labels: readonly string[];
      /**
       * The lanes that were open before this one: the clone's work in
       * progress, which a seat reads before it starts new work. Printed so a
       * count that matches no author shows as a zero the seat can question.
       */
      readonly laneCount: number;
      /** The authors whose open pull requests were counted, so a wrong count can be traced to a login. */
      readonly laneAuthors: readonly string[];
    }
  | {
      readonly kind: 'commented';
      readonly pr: number;
      readonly commentId: number;
      readonly url: string;
    }
  | {
      readonly kind: 'replied';
      readonly pr: number;
      readonly commentId: number;
      readonly url: string;
    }
  | { readonly kind: 'resolved'; readonly pr: number; readonly thread: string }
  | { readonly kind: 'ready'; readonly pr: number }
  | { readonly kind: 'review-requested'; readonly pr: number; readonly reviewer: 'copilot' }
  | { readonly kind: 'closed'; readonly pr: number; readonly commentId: number }
  | {
      readonly kind: 'local-review-posted';
      readonly pr: number;
      /** The full sha the comment states: the commit the reviewer read. */
      readonly commit: string;
      /** The pull request's head as read just before the comment was posted; a push may have moved it since. */
      readonly head: string;
      readonly commentId: number;
      readonly url: string;
    }
  | { readonly kind: 'dispatched'; readonly workflow: string; readonly ref: string }
  | { readonly kind: 'refused'; readonly reason: string };

/** The outcome as the two streams carry it. */
export interface RenderedOutcome {
  readonly stdout: string;
  readonly stderr: string;
}

/** The labels on a new pull request as the done line names them; nothing when there are none. */
function labelsSuffix(labels: readonly string[]): string {
  return labels.length === 0 ? '' : ` labels: ${labels.join(', ')}`;
}

/** What a review of a commit other than the head, as read before posting, is worth to the head; nothing when it is of the head. */
function otherCommitSuffix(commit: string, head: string): string {
  return commit === head
    ? ''
    : ` (not the head as read before posting, ${printable(head)}: an approval counts only if its content is the same; a change request blocks either way)`;
}

/** A write that landed. */
type Landed = Exclude<PullRequestOutcome, { kind: 'refused' }>;

/** The operator's line for each kind of write that landed. */
const DONE_LINES: {
  readonly [K in Landed['kind']]: (outcome: Extract<Landed, { kind: K }>) => string;
} = {
  opened: (outcome) =>
    `opened: draft pull request #${String(outcome.number)} ${outcome.url}${labelsSuffix(outcome.labels)} lanes already open: ${String(outcome.laneCount)} (authors counted: ${outcome.laneAuthors.join(', ')})`,
  commented: (outcome) =>
    `commented: #${String(outcome.pr)} comment ${String(outcome.commentId)} ${outcome.url}`,
  replied: (outcome) =>
    `replied: #${String(outcome.pr)} comment ${String(outcome.commentId)} ${outcome.url}`,
  resolved: (outcome) => `resolved: #${String(outcome.pr)} thread ${outcome.thread}`,
  ready: (outcome) => `ready: #${String(outcome.pr)} is ready for review`,
  'review-requested': (outcome) =>
    `review-requested: #${String(outcome.pr)} of ${outcome.reviewer}`,
  closed: (outcome) =>
    `closed: #${String(outcome.pr)}, reason posted as comment ${String(outcome.commentId)}`,
  'local-review-posted': (outcome) =>
    `local-review-posted: #${String(outcome.pr)} on ${outcome.commit} comment ${String(outcome.commentId)} ${outcome.url}${otherCommitSuffix(outcome.commit, outcome.head)}`,
  dispatched: (outcome) => `dispatched: ${outcome.workflow} on ${outcome.ref}`,
};

/** The operator's line for a write that landed. */
function doneLine<K extends Landed['kind']>(outcome: Extract<Landed, { kind: K }>): string {
  const line: (landed: Extract<Landed, { kind: K }>) => string = DONE_LINES[outcome.kind];
  return line(outcome);
}

/** Render the outcome: exactly the object on stdout under `--json`; otherwise a done line to stdout, a refusal to stderr. */
export function renderPullRequestOutcome(
  outcome: PullRequestOutcome,
  json: boolean,
): RenderedOutcome {
  if (outcome.kind === 'refused') {
    return {
      stdout: json ? `${JSON.stringify(outcome)}\n` : '',
      stderr: `merge-bot pull-request: refused: ${outcome.reason}\n`,
    };
  }
  return {
    stdout: json ? `${JSON.stringify(outcome)}\n` : `${doneLine(outcome)}\n`,
    stderr: '',
  };
}

/** 0 for a write that landed, 3 for a typed refusal. */
export function exitCodeFor(outcome: PullRequestOutcome): number {
  return outcome.kind === 'refused' ? 3 : 0;
}

interface Sinks {
  readonly stdout: Pick<NodeJS.WriteStream, 'write'>;
  readonly stderr: Pick<NodeJS.WriteStream, 'write'>;
}

/** Write the rendered outcome to the two streams. */
export function writePullRequestOutcome(
  outcome: PullRequestOutcome,
  json: boolean,
  sinks: Sinks,
): void {
  const rendered = renderPullRequestOutcome(outcome, json);
  if (rendered.stdout !== '') {
    sinks.stdout.write(rendered.stdout);
  }
  if (rendered.stderr !== '') {
    sinks.stderr.write(rendered.stderr);
  }
}
