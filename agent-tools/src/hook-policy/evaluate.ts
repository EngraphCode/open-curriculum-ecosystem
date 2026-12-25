import { findBlockedPattern } from './blocked-patterns.js';
import { unreadListNote } from './gh-closed-write.js';
import { namingCheckout, unhookedMendNote } from './hooks-cannot-run.js';
import {
  findAddedBlockedContent,
  findAddedScopedBlock,
  type ScopedBlockMatch,
} from './matchers.js';
import type { PathScopeOptions } from './path-scope.js';
import type { CommandPlace } from './primary-branch-switch.js';
import type { ProtectedFinding } from './protected-list.js';
import type {
  BlockedPatternEntry,
  ProtectedFiles,
  RawBlockedPattern,
  ScopedContentBlockGroup,
} from './types.js';

/**
 * Platform-free canonical policy evaluation.
 *
 * Decisions carry domain evidence only — the matched entry, pattern, or
 * scoped match — and no host response shapes or reason copy. Rendering a
 * decision into a host's output contract is the caller's concern (today the
 * two Claude runners; the dispatcher's per-host renderers once they exist).
 *
 * @packageDocumentation
 */
export type PolicyDecision =
  /** A pass; `note` is what the guard says of a command it could not judge whole, or of a mend of the install. */
  | { readonly kind: 'allow'; readonly note?: string }
  | { readonly kind: 'deny-bash-pattern'; readonly entry: BlockedPatternEntry }
  | { readonly kind: 'deny-content-pattern'; readonly pattern: string }
  | { readonly kind: 'deny-scoped-block'; readonly match: ScopedBlockMatch }
  | {
      readonly kind: 'deny-protected-file';
      readonly finding: ProtectedFinding;
      readonly files: ProtectedFiles;
    };

/**
 * One content change with its prior content, and whether its file is in
 * another git repository, already resolved by the caller's IO seams —
 * evaluation is pure and never touches the filesystem.
 */
export interface ResolvedContentChange {
  readonly newContent: string;
  readonly priorContent: string;
  readonly filePath?: string;
  /** True only when the file was positively found in another repository; absent reads as not. */
  readonly inOtherRepository?: boolean;
}

/**
 * Evaluate one Bash command against the blocked-pattern section. The first
 * matching entry wins, in policy declaration order. `hasBot` says whether the
 * clone has a bot identity, and is asked only when a `gh` write needs one;
 * `place` says where the command runs. A pass carries a note where the list of
 * closed repositories was needed and could not be read, and where a commit is
 * one of what the install of the hooks is made from.
 */
export function evaluateBashCommand(
  command: string,
  blockedPatterns: readonly RawBlockedPattern[],
  hasBot?: () => boolean,
  place?: CommandPlace,
): PolicyDecision {
  const entry = findBlockedPattern(command, blockedPatterns, hasBot, place);
  if (entry !== null) {
    return { kind: 'deny-bash-pattern', entry: namingCheckout(entry, command, place) };
  }
  const closed = place?.closed;
  const notes = [
    closed === undefined ? undefined : unreadListNote(command, closed),
    unhookedMendNote(command, place),
  ].filter((note) => note !== undefined);
  return notes.length === 0 ? { kind: 'allow' } : { kind: 'allow', note: notes.join(' ') };
}

/**
 * Evaluate every resolved content change with two layers of detection per
 * change, in order: flat `blocked_patterns` first, then `scoped_blocks`.
 * Nesting is per change, not layer-major: the first deny on any change
 * short-circuits, and allow is returned only after every change is clean. A
 * change in another repository skips the groups that exempt other
 * repositories; the flat layer applies everywhere.
 */
export function evaluateContentChanges(
  changes: readonly ResolvedContentChange[],
  contentPatterns: readonly string[],
  scopedBlocks: readonly ScopedContentBlockGroup[],
  scope: PathScopeOptions = {},
): PolicyDecision {
  for (const { newContent, priorContent, filePath, inOtherRepository } of changes) {
    const pattern = findAddedBlockedContent(newContent, priorContent, contentPatterns);
    if (pattern !== null) {
      return { kind: 'deny-content-pattern', pattern };
    }

    const groups =
      inOtherRepository === true
        ? scopedBlocks.filter((group) => group.excludes_other_repositories !== true)
        : scopedBlocks;
    const match = findAddedScopedBlock(newContent, priorContent, filePath, groups, scope);
    if (match !== null) {
      return { kind: 'deny-scoped-block', match };
    }
  }

  return { kind: 'allow' };
}
