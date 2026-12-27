# Security Policy

## Reporting a Vulnerability

If you find a security issue:

1. Do not report security issues via public GitHub issues.
2. Follow the instructions in the [official security policy at https://www.thenational.academy/.well-known/security.txt](https://www.thenational.academy/.well-known/security.txt).

## Credentials Policy

- Real credentials are only allowed in untracked local files (`.env` and `.env.local`).
- `.env.example` and other tracked files must contain placeholders only.
- `.env` and `.env.local` must never be committed to git.
- Every exception to secret scanning, beyond what a rule itself states in `.rules.gitleaks.toml`, is in `.gitleaks.toml` or `.gitleaksignore`, explicit and justified. No comment in a file makes one.

## Secret Scanning in Repo Hygiene

- Pre-commit hook scans what is staged and refuses the commit when a leak is detected or the scan meets an error.
- Pre-push hook scans the pushed commits and blocks the push when a leak is detected or the scan meets an error.
- CI scans the commits that each pull request and each push to `main` brings, and fails when a leak is detected, when the scan meets an error, and when it cannot tell which commits are new.
- The scans of the push hook and of CI read what each two-parent merge commit itself changed, and refuse a merge of three or more parents.
- No hook, CI run or `pnpm check` reads the whole history as routine. By hand, `pnpm secrets:scan` reads every commit reachable from `HEAD`, a branch or a tag, for example after an upgrade of gitleaks.
- `pnpm secrets:scan:all` reads the same commits as `pnpm secrets:scan`, with `--full-history`, for bootstrap and audit work.
- Full-history scan across all refs is available via `pnpm secrets:scan:all-refs` when auditing history.
