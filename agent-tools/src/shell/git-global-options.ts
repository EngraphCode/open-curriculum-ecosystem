/**
 * Git's own options before the subcommand (`git -C <path> reset`) that take a
 * separate argument when not `=`-joined. Shared by the Claude Bash guard's
 * argument matcher and the Codex seat-rollout reader, which both pass them,
 * with their argument, to find the subcommand.
 *
 * @packageDocumentation
 */

/** The git global options whose argument is the next word unless `=`-joined. */
export const GIT_GLOBAL_OPTIONS_WITH_ARGUMENT: ReadonlySet<string> = new Set([
  '-C',
  '-c',
  '--git-dir',
  '--work-tree',
  '--namespace',
  '--config-env',
  '--attr-source',
  '--shallow-file',
]);

/**
 * The git global options that take no separate argument, from `git --help`
 * and the OPTIONS of git(1) (git 2.54.0). `--exec-path` takes its path only
 * `=`-joined, and a bare one prints the path, so the next word is never its
 * value. The Bash guard steps past these by one word, as git does, and reads
 * an option in neither set both ways.
 */
export const GIT_GLOBAL_OPTIONS_WITHOUT_ARGUMENT: ReadonlySet<string> = new Set([
  '-v',
  '--version',
  '-h',
  '--help',
  '--exec-path',
  '--html-path',
  '--man-path',
  '--info-path',
  '-p',
  '--paginate',
  '-P',
  '--no-pager',
  '--bare',
  '--no-replace-objects',
  '--no-lazy-fetch',
  '--no-optional-locks',
  '--no-advice',
  '--literal-pathspecs',
  '--glob-pathspecs',
  '--noglob-pathspecs',
  '--icase-pathspecs',
]);
