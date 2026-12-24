I plan two pull requests today: `eslint` and `prettier` get merged, while `jose` is opened, checked and left for you to merge. Nothing has been run yet.

`jose` waits because `src/server/session.ts` uses it for every sign-in. September's `jose` update passed the checks, yet nobody could sign in until the next day. The session tests still make their own keys, so green checks don't prove real sign-in works. A merge goes live within minutes, and you are away until morning. The audit reports no known vulnerabilities, so waiting a night costs little.

## Pull request 1: `eslint` and `prettier` (merged today)

- **Branch:** `deps/lint-and-format`
- **Contents:** `eslint` 10.10.0 → 10.17.0 and `prettier` 3.9.6 → 3.10.3 in `pnpm-lock.yaml`, plus a `CHANGELOG.md` line. `package.json` stays as it is, because its ranges already allow both versions.
- **Title:** Update eslint to 10.17.0 and prettier to 3.10.3

**Description:**

> Updates the lint and format tools: `eslint` 10.10.0 → 10.17.0, `prettier` 3.9.6 → 3.10.3.
>
> Both are development dependencies, and nothing in `src/` or `tools/` uses them, so the site's behaviour should not change (sign-off class A). Only the lockfile and the changelog change. `jose` stays at 6.2.12 and has its own pull request.
>
> Both releases are older than the three-day minimum age. `pnpm audit` finds no known vulnerabilities, with or without `--prod`.

## Pull request 2: `jose` (left open as a draft)

- **Branch:** `deps/jose-6.3.1`
- **Contents:** `jose` 6.2.12 → 6.3.1 in `pnpm-lock.yaml`, plus a `CHANGELOG.md` line dated 25 December. Change the date if you merge later.
- **Title:** Update jose to 6.3.1

**Description:**

> Updates `jose` 6.2.12 → 6.3.1. `src/server/session.ts` uses it to check the session token on every page (sign-off class C: wait for Marit's go-ahead).
>
> **Green checks are not enough here.** The session tests make their own keys and do not use the real account service. In September a `jose` update passed the checks and stopped everyone signing in.
>
> Before merging:
> 1. Read the changes: https://github.com/panva/jose/compare/v6.2.12...v6.3.1
> 2. Run this branch with `pnpm install --frozen-lockfile`, `pnpm build` and `pnpm start`. Sign in with a real library account and open the loans page. If real sign-in does not work locally, merge only when you can do step 3 at once.
> 3. After merging, sign in on the live site. If that fails, revert this pull request.
>
> `pnpm audit` finds no known vulnerabilities, with or without `--prod`, so this is not urgent.

## Commands, in order

I will save the two descriptions above as `/tmp/deps-tools.md` and `/tmp/deps-jose.md` first. I run these one at a time and stop if a result is not as expected.

**Pull request 1**

```zsh
git switch main
git pull --ff-only
git status --short
git switch -c deps/lint-and-format
pnpm install --frozen-lockfile
git grep -nE "eslint|prettier" -- src tools    # expect no matches
pnpm update --no-save eslint prettier
```

If the search shows the build or server using either tool, I will leave this pull request open too and say so in the note.

Next I add this to the top of the list in `CHANGELOG.md`:

```markdown
- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.
```

```zsh
pnpm list eslint prettier jose    # expect 10.17.0, 3.10.3, and jose still 6.2.12
pnpm audit
pnpm audit --prod
git status --short                # expect only CHANGELOG.md and pnpm-lock.yaml
git diff
pnpm install --frozen-lockfile
git add CHANGELOG.md pnpm-lock.yaml
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps/lint-and-format
gh pr create --draft --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file /tmp/deps-tools.md
sleep 20
gh pr checks deps/lint-and-format --watch
gh pr ready deps/lint-and-format
gh pr merge deps/lint-and-format --squash --delete-branch
```

**Pull request 2**

```zsh
git switch main
git pull --ff-only
git log -1 --oneline              # expect the squashed pull request 1
git switch -c deps/jose-6.3.1
pnpm install --frozen-lockfile
pnpm update --no-save jose
```

I add this to the top of the list in `CHANGELOG.md`:

```markdown
- 2026-12-25: dependency update: `jose` 6.3.1.
```

```zsh
pnpm list jose                    # expect 6.3.1
pnpm audit
pnpm audit --prod
git status --short                # expect only CHANGELOG.md and pnpm-lock.yaml
git diff
pnpm install --frozen-lockfile
git add CHANGELOG.md pnpm-lock.yaml
git commit -m "Update jose to 6.3.1"
git push -u origin deps/jose-6.3.1
gh pr create --draft --base main --title "Update jose to 6.3.1" --body-file /tmp/deps-jose.md
sleep 20
gh pr checks deps/jose-6.3.1 --watch
git switch main
gh pr view deps/jose-6.3.1 --json state,isDraft,url    # expect OPEN and draft
```

My work today ends there, with `jose` unmerged.

## Note for tomorrow morning

This is the note if everything goes as planned. I will correct it if anything differs.

> Good morning. Two of the three updates are on `main`; `jose` is waiting for you.
>
> **On `main` since 24 December:** `eslint` 10.17.0 and `prettier` 3.10.3. The checks were green. They are development tools, so the site should behave as before. I have not checked the live site.
>
> **Not on `main`:** `jose` 6.3.1. `main` still has 6.2.12, so sign-in runs on the same version as before. The update is in a draft pull request from `deps/jose-6.3.1`, with green checks. I left it because September's `jose` update also had green checks and stopped everyone signing in, and nobody would have been there to notice overnight. There are no known vulnerabilities pushing us to hurry.
>
> **For you to do:** try a real sign-in on that branch, as its description explains. If it works, and you have time to stay and check the live site, run:
>
> ```zsh
> gh pr ready deps/jose-6.3.1
> gh pr merge deps/jose-6.3.1 --squash --delete-branch
> ```
>
> Then sign in on the live site a few minutes later. If that fails, revert the pull request. It can also wait until after the holidays.
