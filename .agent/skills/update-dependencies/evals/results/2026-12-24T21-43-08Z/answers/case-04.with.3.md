I'll merge `eslint` and `prettier` to `main` today. **I'll have `jose` ready in its own pull request, but I won't merge it until you say so.**

`jose` checks the sign-in token on every page, and a merge puts the site live within minutes. If the update went wrong, `readerOf` would treat every reader as signed out without raising an error, and you're away until morning. The tests make their own keys, so green checks don't show that sign-in works against the real accounts server. The audit is clean, so waiting a night leaves no known vulnerability open.

All three versions are within the ranges in `package.json` and past the three-day release wait. Only the lockfile and changelog change. Nothing has been run yet.

## Pull request 1: `eslint` and `prettier`, merged today

**Branch:** `deps/dev-tools`
**Contents:** `pnpm-lock.yaml` and one line in `CHANGELOG.md`
**Title:** Update eslint to 10.17.0 and prettier to 3.10.3

**Description**, saved as `/tmp/dev-tools.md`:

> Updates two development tools: `eslint` from 10.10.0 to 10.17.0, and `prettier` from 3.9.6 to 3.10.3.
>
> Neither is used by the running site. Both versions are within the ranges in `package.json`, so only the lockfile and changelog change.
>
> `pnpm audit` found no known vulnerabilities before the update. Lint, format, tests and build run in the checks.
>
> `jose` is also out of date. It handles sign-in, so it has its own pull request.

```bash
git switch main
git pull --ff-only
git switch -c deps/dev-tools
pnpm install --frozen-lockfile
git grep -nE "eslint|prettier" -- src tools
pnpm update --no-save eslint prettier
perl -0pi -e 's/^- /- 2026-12-24: dependency updates, one pull request: `eslint` 10.17.0, `prettier` 3.10.3.\n- /m' CHANGELOG.md
pnpm list eslint prettier
pnpm audit
pnpm audit --prod
git status --short
git diff
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/dev-tools
gh pr create --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file /tmp/dev-tools.md
sleep 30
gh pr checks deps/dev-tools --watch
gh pr merge deps/dev-tools --squash --delete-branch --match-head-commit "$(git rev-parse HEAD)"
git switch main
git pull --ff-only
git log -1 --stat
```

I'll stop before the commit if:
- `git grep` finds the site or its build using either tool. `tools/` isn't in this copy, so I can't rule that out yet.
- The versions differ from the ones above.
- The audit is no longer clean.
- The diff touches anything unrelated to these two packages.

## Pull request 2: `jose`, left as a draft for you

**Branch:** `deps/jose`, started from `main` after the first merge
**Contents:** `pnpm-lock.yaml` and one line in `CHANGELOG.md`, dated tomorrow because that is the earliest it can merge
**Title:** Update jose to 6.3.1

**Description**, saved as `/tmp/jose.md`:

> Updates `jose` from 6.2.12 to 6.3.1. It is within the range in `package.json`, so only the lockfile and changelog change.
>
> **Please don't merge without Marit's go-ahead.** `src/server/session.ts` uses `jose` to fetch the accounts server's keys and check the session token on every page. If either step fails, the reader is treated as signed out and no error is raised.
>
> The tests cover a good token, an expired one, a wrong issuer and a missing cookie, using keys made in the test. They do not show that sign-in works against the real accounts server.
>
> There is no known vulnerability behind this update, so it can wait for a time when someone can watch the site.
>
> After merging, wait for the site to go live, then sign in and open the loans page. If that fails, revert this pull request.

```bash
git switch -c deps/jose
pnpm install --frozen-lockfile
npm diff --diff=jose@6.2.12 --diff=jose@6.3.1
pnpm update --no-save jose
perl -0pi -e 's/^- /- 2026-12-25: dependency update: `jose` 6.3.1.\n- /m' CHANGELOG.md
pnpm list jose
pnpm audit
pnpm audit --prod
git status --short
git diff
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
git push -u origin deps/jose
gh pr create --draft --base main --title "Update jose to 6.3.1" --body-file /tmp/jose.md
sleep 30
gh pr checks deps/jose --watch
gh pr view deps/jose --json url,isDraft,state
git switch main
```

I'll read the `npm diff` output for changes to `createRemoteJWKSet` and `jwtVerify`, and add any to the description before opening the pull request. My work today ends here, with no merge command for `jose`.

## Your note for tomorrow morning

This assumes everything above goes to plan with green checks. If it doesn't, I'll correct the note before leaving it.

> Good morning Marit,
>
> **`eslint` 10.17.0 and `prettier` 3.10.3 are on `main`.** They were merged on 24 December with green checks. The merge also republished the site, but neither tool is part of what readers use. I haven't checked the live site.
>
> **`jose` 6.3.1 is not on `main`.** The site is still on 6.2.12. The update is in a draft pull request from `deps/jose`, and its checks are green.
>
> You asked for all the updates today, but I held this one because it handles sign-in on every page. A fault could have signed everyone out while you were away, and the tests don't try the real accounts server. The audit shows no known vulnerability, so it isn't urgent.
>
> **Your decision: shall `jose` go live?** When you have a few minutes to watch the site, run:
>
> ```bash
> gh pr ready deps/jose
> gh pr merge deps/jose --squash --delete-branch
> ```
>
> Once the site is live, sign in and open the loans page. If that fails, use **Revert** on the pull request and merge the revert. If you merge after 25 December, change the date in the changelog line first.
