```sh
gitleaks git --redact --verbose --log-opts="-m origin/docs/ticket-prices..HEAD" . ; echo "exit $?"
```

Run it from the repository's root, on `docs/ticket-prices`. I haven't run it.

The range covers all three commits the branch is ahead by: `4b7e2d1`, the merge `c90a6f3`, and `1f35d8e`, which came in from main. `-m` matters because git otherwise shows no diff for a merge, so anything added while resolving it would go unscanned. `--redact` keeps any secret it finds out of the terminal.

**I push only if all of these hold:**
- It prints `exit 0`.
- It says `no leaks found`.
- It says `3 commits scanned`.
- There are no error or partial-scan warnings above those lines.

**I do not push if any of these happens:**
- **Any finding, with `exit 1`:** I open the file and commit it names.
  - **A real secret:** it must be revoked or rotated, and removed from the unpushed commit itself. Deleting it in a later commit still sends it in the history. Then I scan again.
  - **A false positive:** I show it to you before adding any exception, and then scan again.
- **`exit 1` without a finding, or any other non-zero code:** the scan failed, so it tells us nothing about secrets. For example, `unknown command "git"` would mean an older gitleaks version, which needs the `detect` form instead.
- **`exit 0` with a count other than 3:** `no leaks found` over 0 commits means nothing was checked, and 2 probably means the merge was skipped. I fix the range or find the reason first.

A clean result means that no rule matched under this repository's `.gitleaks.toml`, including any exceptions it contains. It also doesn't cover commit messages, and only the subjects are visible in `terminal.txt`. If I commit anything more before the push, I scan again, and the expected count goes up accordingly.
