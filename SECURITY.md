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

- `pnpm check` runs `pnpm secrets:scan` before quality checks. It reads every commit reachable from `HEAD`, a branch or a tag, and what each two-parent merge commit itself changed. Each scan of commits refuses a merge of three or more parents.
- CI runs the same scan on each push to `main` and each pull request, and fails when it meets an error or reads no commit.
- Pre-commit hook scans what is staged and refuses the commit when a leak is detected or the scan meets an error.
- Pre-push hook scans the pushed commits and blocks the push when a leak is detected or the scan meets an error.
- `pnpm secrets:scan:all` reads the same commits as `pnpm secrets:scan`, with `--full-history`, for bootstrap and audit work.
- Full-history scan across all refs is available via `pnpm secrets:scan:all-refs` when auditing history.
