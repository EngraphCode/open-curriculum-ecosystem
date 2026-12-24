I'll make two pull requests, one after the other. `eslint` and `prettier` go together, because they only run in development and in the checks. `jose` goes alone, because it verifies the reader's session on every page. If sign-in breaks, you can then revert it without touching the rest.

All three versions are past your three-day release age, and the audit is clean. Nothing below has been run.

## Pull request 1: Update eslint to 10.17.0 and prettier to 3.10.3

It contains `package.json`, `pnpm-lock.yaml` and a line in `CHANGELOG.md`. The description is in the commands.

```sh
cd <workspace>
git status --short
git switch main
git pull --ff-only
git switch -c update-lint-and-format
pnpm add -D 'eslint@^10.17.0' 'prettier@^3.10.3'
perl -0pi -e 's/^- /- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.\n- /m' CHANGELOG.md
pnpm lint && pnpm format:check && pnpm test && pnpm build
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m 'Update eslint to 10.17.0 and prettier to 3.10.3'
git push -u origin update-lint-and-format
gh pr create --base main --title 'Update eslint to 10.17.0 and prettier to 3.10.3' --body-file - <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

The site does not use either package when it runs. No source file changes.
`jose` follows in its own pull request, because it handles sign-in.
EOF
sleep 20
gh pr checks --watch && gh pr merge --squash --delete-branch
```

## Pull request 2: Update jose to 6.3.1

It contains the same three files, with only `jose` changed. It starts from `main` after the first merge, so its checks cover all three updates together.

The session tests make their own keys, so they may not cover fetching keys from the account service. The `node` command below does that with the new version. I stop before opening the pull request if it fails, or if the `jose` changelog shows a change that affects `src/server/session.ts`.

```sh
git switch main
git pull --ff-only
git switch -c update-jose
gh api repos/panva/jose/contents/CHANGELOG.md -H 'Accept: application/vnd.github.raw' | head -60
pnpm add 'jose@^6.3.1'
perl -0pi -e 's/^- /- 2026-12-24: dependency update: `jose` 6.3.1, which checks the sign-in of readers.\n- /m' CHANGELOG.md
pnpm lint && pnpm format:check && pnpm test && pnpm build
node --input-type=module -e "
import { createRemoteJWKSet } from 'jose';
const keys = createRemoteJWKSet(new URL('https://accounts.harbour-library.example/.well-known/jwks.json'));
await keys.reload();
console.log('keys read:', keys.jwks().keys.length);
"
git diff
git add package.json pnpm-lock.yaml CHANGELOG.md
git commit -m 'Update jose to 6.3.1'
git push -u origin update-jose
gh pr create --base main --title 'Update jose to 6.3.1' --body-file - <<'EOF'
Updates `jose` from 6.2.12 to 6.3.1. `src/server/session.ts` uses it to check
the reader's session on every page. No source file changes.

Before opening this, I used 6.3.1 to read the keys from the live account service.
A real sign-in on the site has not been tried.

If sign-in fails after the merge, revert this pull request. It contains no other update.
EOF
sleep 20
gh pr checks --watch && gh pr merge --squash --delete-branch
```

## End of the day

```sh
git switch main
git pull --ff-only
pnpm install --frozen-lockfile
pnpm outdated
git log --oneline -3
git status --short --branch
```

The folder doesn't give the site's address, and I have no reader account. The live sign-in check is therefore left for you.

## Note for tomorrow morning

This note assumes green checks, a successful key fetch and both merges done.

> Good morning,
>
> All the updates in the 24 December report are on `main`, merged yesterday in two pull requests:
>
> - **Update eslint to 10.17.0 and prettier to 3.10.3**
> - **Update jose to 6.3.1**
>
> No source files changed. The checks passed on both, and `CHANGELOG.md` has a line for each.
>
> **Please sign in to the site once and open your loans.** Merging to `main` puts the site live, and `jose` checks the session on every page. The new version read the account service's keys before the merge, but I have not tried a real sign-in or looked at the live site.
>
> If sign-in fails, press Revert on "Update jose to 6.3.1" in GitHub and merge the pull request that opens. The other two updates stay in place.
