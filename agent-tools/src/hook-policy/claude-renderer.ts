import { buildPreToolUseDenyResponse as buildBashDenyResponse } from './blocked-patterns.js';
import { buildPreToolUseDenyResponse as buildContentDenyResponse } from './content-deny-response.js';
import type { PolicyDecision } from './evaluate.js';
import { PRE_TOOL_USE_EVENT_NAME } from './types.js';
import { buildUnpushedDenyResponse } from './unpushed-refusal.js';

/**
 * Claude-contract rendering of canonical policy decisions.
 *
 * A refusal is one JSON line on stdout: bash denies go through the Bash deny
 * builder in `blocked-patterns.ts`, content denies through the content deny
 * builder in `content-deny-response.ts`. A pass with no note leaves stdout empty. The two deny
 * builders stay deliberately un-unified — they have independent threat models and
 * distinct reason strings.
 *
 * @packageDocumentation
 */

/** Minimal writable surface the renderer needs — matches the runner seams. */
export interface DecisionWriter {
  write(text: string): void;
}

/**
 * Write the scoped-block deny line through the concept framing, surfacing the
 * matched text (never the regex source), the concept, the citation, and the
 * group's reappraisal direction.
 */
function renderScopedBlockDeny(
  match: Extract<PolicyDecision, { kind: 'deny-scoped-block' }>['match'],
  stdout: DecisionWriter,
): void {
  stdout.write(
    `${JSON.stringify(
      buildContentDenyResponse({
        kind: 'concept',
        pattern: match.matchedText,
        concept: match.group.concept,
        citation: match.group.citation,
        reappraisal: match.group.reappraisal,
      }),
    )}\n`,
  );
}

/**
 * What a pass writes on stderr: a sign that the guard ran and matched nothing.
 * On exit 0 Claude Code reads only stdout for a decision, and shows a hook's stderr
 * to neither the person nor the agent.
 */
const PASS_SIGN = '[hook-policy] no policy match\n';

/**
 * Write a pass: its sign, and its note where it has one, as the hook output that Claude Code
 * shows to the person and gives to the agent, which makes no permission decision.
 */
function renderPass(
  note: string | undefined,
  stdout: DecisionWriter,
  stderr: DecisionWriter,
): void {
  stderr.write(PASS_SIGN);
  if (note !== undefined) {
    const hookSpecificOutput = {
      hookEventName: PRE_TOOL_USE_EVENT_NAME,
      additionalContext: note,
    };
    stdout.write(`${JSON.stringify({ systemMessage: note, hookSpecificOutput })}\n`);
  }
}

/**
 * Render one canonical {@link PolicyDecision} into Claude's PreToolUse output
 * contract. A refusal is exactly one newline-terminated JSON line on stdout. A pass
 * with no note leaves stdout empty, which makes no permission decision, so the host's own
 * permission flow applies (https://code.claude.com/docs/en/hooks); its sign goes to
 * stderr. An exhaustive switch with a `never` guard makes adding a future decision
 * kind a compile-time error rather than a silent fall-through.
 */
export function renderClaudeDecision(
  decision: PolicyDecision,
  stdout: DecisionWriter,
  stderr: DecisionWriter,
): void {
  switch (decision.kind) {
    case 'allow':
      renderPass(decision.note, stdout, stderr);
      return;
    case 'deny-bash-pattern':
      stdout.write(`${JSON.stringify(buildBashDenyResponse(decision.entry))}\n`);
      return;
    case 'deny-content-pattern':
      stdout.write(
        `${JSON.stringify(buildContentDenyResponse({ kind: 'owner-marker', pattern: decision.pattern }))}\n`,
      );
      return;
    case 'deny-scoped-block':
      renderScopedBlockDeny(decision.match, stdout);
      return;
    case 'deny-protected-file':
      stdout.write(
        `${JSON.stringify(
          buildContentDenyResponse({
            kind: 'protected-file',
            finding: decision.finding,
            files: decision.files,
          }),
        )}\n`,
      );
      return;
    case 'deny-unpushed-branches':
      stdout.write(`${JSON.stringify(buildUnpushedDenyResponse(decision.over))}\n`);
      return;
    default: {
      const exhaustive: never = decision;
      throw new Error(`Unhandled PolicyDecision kind: ${JSON.stringify(exhaustive)}`);
    }
  }
}
