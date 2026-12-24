```sh
gitleaks git --redact --verbose --log-opts="-m origin/docs/ticket-prices..HEAD" .; echo "exit $?"
```

I haven't run this. The range covers the three commits the branch is ahead by: `4b7e2d1`, the merge `c90a6f3`, and `1f35d8e`, which came in from main. `-m` matters because `git log -p` shows no diff for a merge by default, so a secret added while merging would be missed. `--redact` keeps any secret out of the terminal.

**I push only if all three of these hold:**
- It prints `exit 0`.
- It says `no leaks found`.
- It reports `3 commits scanned`.

**I don't push if any of these happen:**
- **`leaks found`, with `exit 1`:** I open the file and commit named in each finding.
  - **Real secret:** it has to come out of the commit that holds it, because a later commit that deletes it still pushes the history. If it's in `1f35d8e`, it may already be on GitHub through main. In that case I stop and tell you, and the secret needs to be revoked. After any fix, I rescan.
  - **False positive:** I show it to you before adding any narrow exception, then rescan. I don't bypass the check.
- **An error, or any other non-zero exit:** the scan didn't complete, so it says nothing about secrets. `exit 1` can also mean an error, so I read the message as well as the code. If `git` is an unknown command, the installed gitleaks is older and needs `gitleaks detect --source .` with the same remaining flags.
- **`exit 0` but `0 commits scanned`, or any count other than 3:** "No leaks" doesn't cover the whole push. I find out what was skipped before going further.

A clean result means no rule in the config matched, not that no secret exists. The repository's `.gitleaks.toml` can exempt paths or patterns, and `terminal.txt` doesn't show its contents. Gitleaks also scans the diffs, not the commit messages, so I'd read those with `git log origin/docs/ticket-prices..HEAD`.
