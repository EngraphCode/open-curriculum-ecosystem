# ADR-111: Secrets Scanning as a Quality Gate

## Status

Accepted. Revised 2026-05-10 to align routine gate scope with ADR-121,
2026-12-23 to state what each scan reads, 2026-12-24 to add the commit's scan,
to state the options of the scans in full, to refuse a merge that they cannot read,
to hold every exception in gitleaks's two files and to have git show every staged file
as text, 2026-12-25 to hold the rules in this repository, and 2026-12-27 to scan
the new commits alone in every routine gate.

## Context

After history scrubbing, repository hygiene still depends on preventing re-introduction
of secrets in future commits. The policy requirements are:

- Real credentials are only held in local untracked `.env*` files.
- `.env.example` and other tracked docs/examples use placeholders.
- Routine gates must prevent new secret-like values from entering branch and
  tag history. Scans of the whole history remain required for bootstrap, an
  upgrade of gitleaks or its rules, incident response, and repository forensics.

## Decision

Introduce secrets scanning as a mandatory quality gate across local workflow and CI:

- Keep `.env` and `.env.local` as local-only files for credentials.
- Scan each new commit in the routine gates, matching ADR-121: when it is made,
  when it is pushed, and in CI. No hook, no CI run and no `pnpm check` reads the
  whole history again as routine: it was read clean many times, and reading it
  again says nothing new (the human engineer's ruling of 2026-12-27). A push that
  cannot tell which commits are new says so, and scans those that no remote-tracking
  branch of any remote has: that can be more than it sends, or fewer.
- Retain `pnpm secrets:scan`, run by hand, for the whole history. It reads every
  commit reachable from `HEAD`, any branch or any tag. gitleaks's new rules find
  nothing in old commits until somebody runs it (§Upgrading gitleaks).
- Retain `pnpm secrets:scan:all` for bootstrap and audit scans. It reads the same
  commits, with git's `--full-history`.
- Enforce an additional forensic scan via `pnpm secrets:scan:all-refs` for
  repository forensics and audits. It reads every ref.
- Read what a two-parent merge commit itself changed (a conflict's resolution, an
  added edit) in every scan of commits, with git's `--remerge-diff`, which prints
  nothing for a clean merge.
- Refuse, in every scan of commits, a merge of three or more parents, for which
  `--remerge-diff` prints nothing. The refusal names the merge; the branches are
  merged one at a time.
- Pass gitleaks's `--ignore-gitleaks-allow` in every scan, so that no comment in a
  file leaves its line out of the scan.
- Pass git's `--text` in the three scripts and the pre-push scan. Name the
  repository's own configuration with gitleaks's `--config`, as `./.gitleaks.toml`,
  in exactly that form; the tests of the commit's and the push's scans hold it.
- Hold gitleaks's rules in `.rules.gitleaks.toml`, copied at the version that the
  file names, which `.gitleaks.toml` reads. The copy has every rule, and leaves out
  gitleaks's global exceptions and those of the rule `gcp-api-key`. CI refuses a
  version other than the one it installs. An exception, beyond what a rule states in
  that file, is this repository's own.
- Refuse a shallow clone in the three scripts, which read history.
- Scan the new commits in CI on every push to `main` and every pull request, since
  a hook can be left out and GitHub's web editor has none. The job calls gitleaks
  as the push hook does, from a script that needs git and gitleaks alone
  (`agent-tools/src/secret-scan/scan-new-commits.sh`), so that nothing is
  installed before the scan; `validate-check-ci-parity` fails when the two calls
  differ. On a pull request the new commits are those of its merge with its base
  that the base does not have; on a push, those since the commit that `main` was
  at. The job fails when the scan finds a secret or meets an error, when it cannot
  tell which commits are new or is given none, and in a shallow clone. On a push
  it also reads the last 50 commits on `main`'s own line, so that a push whose run
  did not start, or whose scan did not succeed, is read by the pushes after it. A
  run on `main` whose scan met an error is still run again until it succeeds. One
  that found a secret is not:
  [what to do then](../../operations/troubleshooting.md#the-secret-scan-finds-a-secret).
- Scan what is staged in the pre-commit Husky hook, before it is in a commit, where a
  secret is easily taken out. The scan reads the index git commits from, that of
  `git commit <path>` and `git commit -a` included. A finding, a scan error or a
  missing `gitleaks` refuses the commit.
- Have git show every staged file as text in that scan, whatever a `.gitattributes`
  file says of it.
- Add a pre-push Husky check that scans the pushed commits and blocks the push on
  a detected secret-like value or a scan error. A push with no new commit passes.
- Keep allowlisting strict:
  - Every exception, beyond what a rule itself states in `.rules.gitleaks.toml`, is in
    a file that a reviewer reads: an entry of `.gitleaks.toml`, or the exact
    fingerprint of one finding in history in `.gitleaksignore`.
  - No broad allowlists: an entry names the rule, the path or the exact line it is for.
  - The scan can report a pre-release version in a lock file. Check that the finding is
    one, then add one narrow entry to `.gitleaks.toml`, for that rule, that file and the
    form of that line.

## Consequences

### Positive

- Prevents accidental re-introduction of credentials after history cleanup.
- Keeps developers from having to manually remember branch policy or the arguments
  of a scan.
- Allows policy to be version-controlled and audited with the codebase.

### Negative

- Commits and pushes from machines without `gitleaks` installed are refused.
- A commit waits for the scan of what is staged.
- Pre-push checks take longer than a plain push: the pushed commits are scanned
  first.
- A new rule of gitleaks reaches old commits only when somebody runs
  `pnpm secrets:scan`.

### Neutral

- Secret policy remains external to application runtime concerns and is enforced by
  tooling.

## Implementation

- Update `.gitleaks.toml` with strict rules and an explicit, narrow allowlist.
- Add CI history-depth configuration (`fetch-depth: 0`) in
  `.github/workflows/ci.yml`, so that git can tell which commits are new.
- Add CI step to run secret scan before build/test.
- Add the staged scan in `.husky/pre-commit` and the scan of the pushed commits in
  `.husky/pre-push`: two modes of one command, in `agent-tools/src/secret-scan/`. CI
  makes the scan of the second with a script beside it, `scan-new-commits.sh`.
- Document policy and workflow in README, CONTRIBUTING, agent security guidance,
  and environment documentation.
- Update WS1 in
  `.agent/plans/semantic-search/archive/completed/public-release-readiness.plan.md`.

### Upgrading gitleaks

1. Change the version and its digests in `.github/workflows/ci.yml`,
   `docs/engineering/setup.md` and the two `cloud-environment-*.sh` scripts of
   `.agent/claude-harness-integrations/`, and `minVersion` in `.gitleaks.toml`.
2. In `.rules.gitleaks.toml`, put the new version in the line `# gitleaks <version>`,
   and put every rule of `config/gitleaks.toml`, at the new version's tag in
   gitleaks's repository, in place of the rules there. The rules run from the first
   `[[rules]]` to the end of the file, so gitleaks's global exceptions, which stand
   before them, are left out. Before you commit, take out the exceptions of the rule
   `gcp-api-key` too: its `[[rules.allowlists]]` line and the list under it.
3. Compare the two from the first rule on. The command prints one line that gives the
   place, then the lines taken out of `gcp-api-key`, each after a `<`, and nothing else:

   ```bash
   version=$(sed -n 's/^# gitleaks //p' .rules.gitleaks.toml)
   diff <(curl -sSfL "https://raw.githubusercontent.com/gitleaks/gitleaks/v${version}/config/gitleaks.toml" |
     sed -n '/^\[\[rules\]\]$/,$p') <(sed -n '/^\[\[rules\]\]$/,$p' .rules.gitleaks.toml)
   ```

4. Run `pnpm secrets:scan`, and judge each new finding by itself.

Do step 4 also when an exception in `.gitleaks.toml` or `.gitleaksignore` is removed
or narrowed: no other scan reads the old commits that it covered.

CI compares the version alone, so whoever reviews a change to `.rules.gitleaks.toml`
runs the command of step 3.

## Related Decisions

- [ADR-016](./016-dotenv-for-configuration.md) — Dotenv for environment
  configuration
- [ADR-013](./013-husky-and-lint-staged.md) — Husky hooks for pre-push checks
