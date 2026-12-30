import fs from 'node:fs/promises';

import { err, isErr, ok, type Result } from '@oaknational/result';

import { GUARD_REPAIR_STEPS } from './guard-runner-decisions.js';
import {
  POLICY_URL,
  parseBlockedContentPolicy,
  parseBlockedPatternPolicy,
  parseProtectedFiles,
  parseScopedContentBlocks,
  parseUnpushedBranchesRule,
} from './policy-loader.js';
import { unjudgedKindsIn } from './unjudged-kinds.js';
import type {
  ProtectedFiles,
  RawBlockedPattern,
  ScopedContentBlockGroup,
  UnpushedBranchesRule,
} from './types.js';

/**
 * One validated read of the canonical hook policy.
 *
 * Section outcomes are held independently so a malformed section only fails
 * the guards that need it: the Bash guard must stay operational when a
 * content section is broken (and vice versa), because a fail-closed Bash
 * guard blocks the very rebuild command that would repair the policy — the
 * lived brick class the runners' fail-open bootstrap exists to prevent.
 *
 * @packageDocumentation
 */
export interface PolicySnapshot {
  /** `hooks.preToolUse.blocked_patterns` — the Bash guard section. */
  readonly bashPatterns: Result<readonly RawBlockedPattern[], Error>;
  /** `hooks.preToolUseContent.blocked_patterns` — flat content patterns. */
  readonly contentPatterns: Result<readonly string[], Error>;
  /** `hooks.preToolUseContent.scoped_blocks` — path-scoped doctrine blocks. */
  readonly scopedBlocks: Result<readonly ScopedContentBlockGroup[], Error>;
  /** `hooks.preToolUseContent.protected_files` — the files no subagent changes; `undefined` where the policy has none. */
  readonly protectedFiles: Result<ProtectedFiles | undefined, Error>;
  /** `hooks.preToolUse.unpushed_branches` — the rule on a new branch; `undefined` where the policy has none. */
  readonly unpushedBranches: Result<UnpushedBranchesRule | undefined, Error>;
  /** The kinds of entry in the Bash guard section that this build does not know. */
  readonly unjudgedKinds: readonly string[];
}

/**
 * Word a policy file the guard could not use, for the person who reads the
 * refusal: the file, the cause, and the repair. A valid file can also be refused
 * by a built guard older than it, so the rebuild is named beside the correction.
 */
export function policyUnusable(cause: unknown): Error {
  const detail = (cause instanceof Error ? cause.message : String(cause)).replace(/\.$/u, '');
  return new Error(
    `This tool call was blocked because the hook policy .agent/hooks/policy.json could not be ` +
      `used: ${detail}. To repair it, a person corrects that file in an editor or, if the file ` +
      `is right, rebuilds the out-of-date guard in an ordinary terminal, in this checkout: ` +
      `${GUARD_REPAIR_STEPS}.`,
    { cause },
  );
}

/** Injectable read seam so tests can count reads and simulate failures. */
export type ReadPolicyText = (policyUrl: URL) => Promise<string>;

/** Real filesystem read for the production seam default. */
function readPolicyTextFromFile(policyUrl: URL): Promise<string> {
  return fs.readFile(policyUrl, 'utf8');
}

/** Capture one section parse as an independent outcome. */
function sectionOutcome<T>(parseSection: () => T): Result<T, Error> {
  try {
    return ok(parseSection());
  } catch (error) {
    return err(error instanceof Error ? error : new Error(String(error)));
  }
}

/**
 * Load the canonical hook policy with exactly one read and one parse.
 *
 * Read and JSON-parse failures throw raw — they poison every section alike,
 * and the dispatcher words them through {@link policyUnusable}. Section-level validation failures are captured per section; each
 * consumer unwraps only the sections its route needs via
 * {@link unwrapPolicySection}.
 */
export async function loadPolicySnapshot(
  policyUrl: URL = POLICY_URL,
  readPolicyText: ReadPolicyText = readPolicyTextFromFile,
): Promise<PolicySnapshot> {
  const policyText = await readPolicyText(policyUrl);
  const policy: unknown = JSON.parse(policyText);

  return {
    bashPatterns: sectionOutcome(() => parseBlockedPatternPolicy(policy)),
    contentPatterns: sectionOutcome(() => parseBlockedContentPolicy(policy)),
    scopedBlocks: sectionOutcome(() => parseScopedContentBlocks(policy)),
    protectedFiles: sectionOutcome(() => parseProtectedFiles(policy)),
    unpushedBranches: sectionOutcome(() => parseUnpushedBranchesRule(policy)),
    unjudgedKinds: unjudgedKindsIn(policy),
  };
}

/**
 * Unwrap one section outcome at a consumption boundary, throwing a section
 * error worded by {@link policyUnusable} with the original as its cause.
 */
export function unwrapPolicySection<T>(section: Result<T, Error>): T {
  if (isErr(section)) {
    throw policyUnusable(section.error);
  }
  return section.value;
}
