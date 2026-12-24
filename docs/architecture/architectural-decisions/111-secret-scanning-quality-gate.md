# ADR-111: Secrets Scanning as a Quality Gate

## Status

Accepted. Revised 2026-05-10 to align routine gate scope with ADR-121,
2026-12-23 to state what each scan reads, and 2026-12-24 to add the commit's scan,
to state the options of the scans in full, to refuse a merge that they cannot read,
to hold every exception in gitleaks's two files and to have git show every staged file
as text.

## Context

After history scrubbing, repository hygiene still depends on preventing re-introduction
of secrets in future commits. The policy requirements are:

- Real credentials are only held in local untracked `.env*` files.
- `.env.example` and other tracked docs/examples use placeholders.
- Routine gates must prevent new secret-like values from entering branch and
  tag history. Full-history scans remain required for bootstrap, incident
  response, and repository forensics.

## Decision

Introduce secrets scanning as a mandatory quality gate across local workflow and CI:

- Keep `.env` and `.env.local` as local-only files for credentials.
- Enforce routine scanning via `pnpm secrets:scan` in normal gate surfaces,
  matching ADR-121. It reads every commit reachable from `HEAD`, any branch or
  any tag.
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
  repository's own configuration, `.gitleaks.toml`, with gitleaks's `--config`.
- Refuse a shallow clone in the three scripts, which read history.
- Run `pnpm secrets:scan` in CI on every push to `main` and every pull request,
  where `HEAD` is the pull request's merge with its base. The job fails when the
  scan finds a secret, meets an error or reads no commit.
- Scan what is staged in the pre-commit Husky hook, before it is in a commit, where a
  secret is easily taken out. The scan reads the index git commits from, that of
  `git commit <path>` and `git commit -a` included. A finding, a scan error or a
  missing `gitleaks` refuses the commit.
- Have git show every staged file as text in that scan, whatever a `.gitattributes`
  file says of it.
- Add a pre-push Husky check that scans the pushed commits and blocks the push on
  a detected secret-like value or a scan error. A push with no new commit passes.
- Keep allowlisting strict:
  - Every exception is in a file that a reviewer reads: an entry of `.gitleaks.toml`,
    or the exact fingerprint of one finding in history in `.gitleaksignore`.
  - No broad allowlists: an entry names the rule, the path or the exact line it is for.

## Consequences

### Positive

- Prevents accidental re-introduction of credentials after history cleanup.
- Keeps developers from having to manually remember branch policy or full-history
  command arguments.
- Allows policy to be version-controlled and audited with the codebase.

### Negative

- Commits and pushes from machines without `gitleaks` installed are refused.
- A commit waits for the scan of what is staged.
- Pre-push checks take longer than a plain push: the pushed commits are scanned
  first, and `pnpm check` then scans the history.

### Neutral

- Secret policy remains external to application runtime concerns and is enforced by
  tooling.

## Implementation

- Update `.gitleaks.toml` with strict rules and an explicit, narrow allowlist.
- Add CI history-depth configuration (`fetch-depth: 0`) in
  `.github/workflows/ci.yml`.
- Add CI step to run secret scan before build/test.
- Add the staged scan in `.husky/pre-commit` and the scan of the pushed commits in
  `.husky/pre-push`: two modes of one command, in `agent-tools/src/secret-scan/`.
- Document policy and workflow in README, CONTRIBUTING, agent security guidance,
  and environment documentation.
- Update WS1 in
  `.agent/plans/semantic-search/archive/completed/public-release-readiness.plan.md`.

## Related Decisions

- [ADR-016](./016-dotenv-for-configuration.md) — Dotenv for environment
  configuration
- [ADR-013](./013-husky-and-lint-staged.md) — Husky hooks for pre-push checks
