/**
 * The known Bash-guard match kinds — the single source both the runtime
 * schema and the commit-time known-kind enforcement consume, so the two can
 * never drift (a kind known to the enforcement but not the schema would
 * degrade entries silently in production while the enforcement test passed).
 */
export const BLOCKED_PATTERN_MATCH_KINDS = [
  'token-subsequence',
  'substring',
  'regex',
  'argv',
  // The argument-aware matcher at the grammar that reads operands and the `git add` table. A
  // build that does not know this kind, or lacks the entry's option table, reads the entry in
  // the default mode, so there its words are enforced before a rebuild.
  'invocation',
  // A command that would print an env file's contents. The pattern is its plain
  // spelling, which a build that predates the kind matches in the default mode.
  'env-file-print',
  // Each pattern of these is a label: a build that predates the kind finds it in no command.
  'environment-print',
  'hooks-path-change',
  'push-empty-source',
  'push-variable-deletion',
  'primary-branch-switch',
  'gh-owner-write',
  'gh-closed-write',
  'hooks-cannot-run',
  'unbounded-wait',
] as const;
