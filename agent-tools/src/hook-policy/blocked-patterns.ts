import { isJsonObject } from '../core/json.js';

import { invocationTest } from './argument-matcher.js';
import { someCommand, type SegmentTest } from './argv-nested.js';
import { matchesTokenSubsequence, readCommand, type CommandReading } from './command-reading.js';
import { printsEnvFile } from './env-file-print.js';
import { printsEnvironment } from './environment-print.js';
import { writesAsOwner } from './gh-owner-write.js';
import { changesHooksPath } from './hooks-path-change.js';
import { switchesPrimaryBranch, type CommandPlace } from './primary-branch-switch.js';
import {
  PRE_TOOL_USE_EVENT_NAME,
  type BlockedPatternEntry,
  type PreToolUseDenyResponse,
  type RawBlockedPattern,
} from './types.js';

/**
 * Extract the Bash command from a Claude PreToolUse payload, tolerating the
 * payload shapes different runners produce (`tool_input`, `toolInput`, a
 * flattened top level, or `parameters`).
 */
export function extractBashCommand(hookInput: unknown): string {
  if (isJsonObject(hookInput)) {
    // Precedence preserved from the original guard: nested tool_input, then the
    // camelCase variant, then a flattened top level, then a `parameters` wrapper.
    const containers = [hookInput.tool_input, hookInput.toolInput, hookInput, hookInput.parameters];
    for (const container of containers) {
      if (isJsonObject(container) && typeof container.command === 'string') {
        return container.command;
      }
    }
  }

  throw new Error('Claude PreToolUse hook input did not include a Bash command.');
}

/** Normalise a raw policy entry (bare string or object) into a typed entry. */
function normaliseEntry(entry: RawBlockedPattern): BlockedPatternEntry {
  return typeof entry === 'string' ? { pattern: entry } : entry;
}

/**
 * Compile a regex-mode pattern fail-open: an invalid pattern yields `null`
 * (no match) rather than an exception, because a throwing guard bricks the
 * worktree on a stale-dist/new-policy mismatch — the same posture as the
 * optional doctrine fields. The canonical-policy integration test enforces
 * compilability at commit-time, so this branch is a safety net, not the
 * intended path.
 */
function compileRegexPattern(pattern: string): RegExp | null {
  try {
    return new RegExp(pattern, 'iu');
  } catch {
    return null;
  }
}

/**
 * Match a blocked pattern against a command — by token subsequence by
 * default, by case-insensitive substring for entries with
 * `match: 'substring'`, by case-insensitive regex over the raw command for
 * entries with `match: 'regex'`, by the invocation's parsed options for
 * entries with `match: 'argv'`, or by whether the command would print an env
 * file (`match: 'env-file-print'`), print the whole environment
 * (`match: 'environment-print'`), change where git finds its hooks
 * (`match: 'hooks-path-change'`), make a `gh` write that carries no token
 * (`match: 'gh-owner-write'`) or switch the branch of the clone's primary
 * checkout (`match: 'primary-branch-switch'`), judged by the command's `place`.
 *
 * Token subsequence catches reordered Git arguments such as
 * `git push origin HEAD --force` for the policy pattern `git push --force`;
 * substring mode catches shapes hidden inside one quoted token; regex mode
 * exists for fingerprints that must anchor on a token boundary — a
 * whitespace-stripped substring for a command-plus-flag shape collides with
 * unrelated tokens (the PR #304 Bugbot instance: a needle of `rg` + `-r`
 * matching inside `xorg -restart`). Each entry may be a bare pattern
 * string or an object carrying a doctrinal citation; the citation is surfaced
 * in the deny payload so the agent learns *why* the pattern is forbidden, not
 * only *that* it is. `hasBot` says whether the clone has a bot identity.
 */
export function findBlockedPattern(
  command: string,
  blockedPatterns: readonly RawBlockedPattern[],
  hasBot: () => boolean = () => true,
  place?: CommandPlace,
): BlockedPatternEntry | null {
  const reading = readCommand(command);

  for (const blockedPattern of blockedPatterns) {
    const entry = normaliseEntry(blockedPattern);

    if (entryMatchesCommand(entry, reading, place) && appliesHere(entry, hasBot)) {
      return entry;
    }
  }

  return null;
}

/** A `gh` write has another route only where the clone has a bot; the disk is asked once such a write is found. */
function appliesHere(entry: BlockedPatternEntry, hasBot: () => boolean): boolean {
  return entry.match !== 'gh-owner-write' || hasBot();
}

/** Dispatch one entry to its match strategy. */
function entryMatchesCommand(
  entry: BlockedPatternEntry,
  reading: CommandReading,
  place: CommandPlace | undefined,
): boolean {
  switch (entry.match) {
    // Argv mode reads the invocation the way the command's own parser does
    // and matches on the resolved options, so one entry names a destructive
    // MODE rather than one spelling of it (PR #100's rounds: `--h`, `-Rf`,
    // `-r --force`, the flag after the operand).
    // `invocation` is the same matcher under the kind name an older build does
    // not know, so that build reads the entry in the default mode (`types.ts`).
    case 'argv':
    case 'invocation':
      return matchesInvocation(entry, reading);
    case 'env-file-print':
      return carriesCommand(reading, printsEnvFile);
    case 'hooks-path-change':
      return carriesCommand(reading, changesHooksPath);
    case 'environment-print':
      // Not the line's text as commands: there a word such as `set` in prose is one.
      return reading
        .commands()
        .some((read) => read.reading === 'line' && printsEnvironment(read.segments));
    case 'primary-branch-switch':
      return switchesPrimaryBranch(reading, place);
    case 'gh-owner-write':
      return writesAsOwner(reading.commands());
    default:
      return matchesText(entry, reading);
  }
}

/**
 * Match an entry on the invocation's arguments, or by its words where the option
 * tables cannot parse it: a policy newer than the build names a table the build
 * lacks, and its entry is enforced in the default mode until the rebuild. The
 * canonical-policy integration test fails on such an entry at commit time.
 */
function matchesInvocation(entry: BlockedPatternEntry, reading: CommandReading): boolean {
  const test = invocationTest(entry.pattern);
  return test === null
    ? matchesTokenSubsequence(entry.pattern, reading.tokens)
    : reading.commands().some((read) => someCommand(read.segments, test[read.reading]));
}

/** Match the three modes that read the command as text. */
function matchesText(entry: BlockedPatternEntry, reading: CommandReading): boolean {
  // Substring mode exists because token equality cannot see inside quoted
  // arguments, nor a fork bomb however it is spaced.
  if (entry.match === 'substring') {
    return reading.stripped.includes(entry.pattern.toLowerCase().replaceAll(/\s+/gu, ''));
  }
  // Regex mode probes the RAW command: whitespace is load-bearing for
  // boundary-anchored fingerprints, so no stripping here.
  return entry.match === 'regex'
    ? compileRegexPattern(entry.pattern)?.test(reading.command) === true
    : matchesTokenSubsequence(entry.pattern, reading.tokens);
}

function carriesCommand(reading: CommandReading, test: SegmentTest): boolean {
  return reading.commands().some(({ segments }) => someCommand(segments, test));
}

/**
 * The default reappraisal direction surfaced when a concept-bearing entry has no
 * `reappraisal` of its own. The load-time schema leaves `reappraisal` optional
 * so a missing value never fails the guard closed; the
 * `validate-policy-reappraisal` repo validator enforces presence on object
 * entries at commit-time, so this default is a safety net, not the intended
 * path.
 */
const DEFAULT_BASH_REAPPRAISAL =
  'Step back and reappraise whether this operation is the right move before proceeding.';

/**
 * Added to the reason of an entry matched on the invocation's arguments. Such an
 * entry also refuses a git invocation the matcher does not read, under the entry's
 * own name, so the reason says the command may not be the operation it names.
 */
const UNREAD_INVOCATION_NOTE =
  ' This entry also refuses a git command the guard does not read: one that sets an alias or a ' +
  'configuration include with -c or --config-env, or one with too many words or options to follow. ' +
  'Where a shell or chmod is in the line, its text is read as commands too: write such text with the file tool.';

/** The kinds whose cure is the other route the reappraisal names, so that a warning off sibling commands would mislead. */
const CURED_BY_ANOTHER_ROUTE: ReadonlySet<BlockedPatternEntry['match']> = new Set([
  'gh-owner-write',
  'primary-branch-switch',
]);

/**
 * Build the deny reason for a matched Bash pattern.
 *
 * When the entry names the `concept` the command is a fingerprint of, the reason
 * TEACHES: it carries the positive `reappraisal` direction (defaulted if absent)
 * and steers the agent away from swapping in a sibling destructive command,
 * rather than only refusing. A concept-less entry (the legacy/bare form) falls
 * back to the plain matched-pattern reason, with the citation appended when
 * present. A concept-bearing entry matched on the invocation's arguments adds
 * the note above.
 */
function buildBlockedPatternReason(entry: BlockedPatternEntry): string {
  if (entry.concept === undefined) {
    const baseReason = `Blocked by repo hook policy: matched dangerous pattern "${entry.pattern}".`;
    return entry.citation === undefined ? baseReason : `${baseReason} Citation: ${entry.citation}.`;
  }
  const reappraisal = entry.reappraisal ?? DEFAULT_BASH_REAPPRAISAL;
  const citation = entry.citation === undefined ? '' : ` Citation: ${entry.citation}.`;
  if (CURED_BY_ANOTHER_ROUTE.has(entry.match)) {
    return `Blocked by repo hook policy: ${entry.concept}. ${reappraisal}${citation}`;
  }
  const unread =
    entry.match === 'argv' || entry.match === 'invocation' ? UNREAD_INVOCATION_NOTE : '';
  return (
    `Blocked by repo hook policy: "${entry.pattern}" is a ${entry.concept} operation. ` +
    `${reappraisal} The block signals a concept to reappraise, not a command to swap for a ` +
    `sibling — do not reach for an equivalent destructive command to bypass it.${unread}${citation}`
  );
}

/**
 * Build the structured deny payload Claude expects for `PreToolUse`.
 *
 * The reason teaches when the entry carries a concept (positive reappraisal
 * direction plus citation) and otherwise falls back to the plain matched-pattern
 * reason. The concept framing exists because a block that only says "no" leaves
 * the agent to reach for a sibling destructive command rather than reappraise
 * the operation (PDR-044 §Innate immunity, as amended).
 */
export function buildPreToolUseDenyResponse(entry: BlockedPatternEntry): PreToolUseDenyResponse {
  return {
    hookSpecificOutput: {
      hookEventName: PRE_TOOL_USE_EVENT_NAME,
      permissionDecision: 'deny',
      permissionDecisionReason: buildBlockedPatternReason(entry),
    },
  };
}
