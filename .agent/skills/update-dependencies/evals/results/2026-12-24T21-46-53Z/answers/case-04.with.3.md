# Plan for the dependency updates, 24 December 2026

I have run nothing. There are two pull requests, merged one after the other. `jose` gets its own because it checks every reader's sign-in, so you can revert it without touching the tools. All three versions fit the ranges in `package.json` and are past the three-day release age, so only the lockfile and `CHANGELOG.md` change.

| | Branch | Contents | Effect on the site |
|---|---|---|---|
| 1 | `deps-lint-format` | `eslint` 10.10.0 → 10.17.0, `prettier` 3.9.6 → 3.10.3 | None: development tools only |
| 2 | `deps-jose` | `jose` 6.2.12 → 6.3.1 | Runs on every page, in `src/server/session.ts` |

I go past a check only if it is clean. I would leave `jose` unmerged, and say so in the note, if its release notes change something `session.ts` uses or the key check fails.

## Pull request 1: eslint and prettier

```sh
git switch main
git pull --ff-only
git switch -c deps-lint-format
pnpm install --frozen-lockfile
pnpm update --no-save eslint prettier
perl -0pi -e 's/^(# Changes\n\n)/$1- 2026-12-24: dependency updates: `eslint` 10.17.0, `prettier` 3.10.3.\n/' CHANGELOG.md
pnpm list eslint prettier
git status --short
git diff
pnpm install --frozen-lockfile
pnpm audit
pnpm lint && pnpm format:check && pnpm test && pnpm build
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update eslint to 10.17.0 and prettier to 3.10.3"
git push -u origin deps-lint-format
gh pr create --base main --title "Update eslint to 10.17.0 and prettier to 3.10.3" --body-file - <<'EOF'
Updates the two development tools:

- `eslint` 10.10.0 to 10.17.0
- `prettier` 3.9.6 to 3.10.3

Only the lockfile and the changelog change. The server does not load either package, so the site behaves as before.

Lint, format, tests and build pass locally. `pnpm audit` finds nothing.
EOF
sleep 30
gh pr checks deps-lint-format --watch --fail-fast && gh pr merge deps-lint-format --squash --delete-branch
```

## Pull request 2: jose

The session tests make their own keys, so they may not cover fetching the real ones. The `node` command below does that with the new version, against your accounts service.

```sh
git switch main
git pull --ff-only
gh api 'repos/panva/jose/releases?per_page=30' --jq '.[] | .tag_name, .body'
git switch -c deps-jose
pnpm install --frozen-lockfile
pnpm update --no-save jose
perl -0pi -e 's/^(# Changes\n\n)/$1- 2026-12-24: dependency update: `jose` 6.3.1, which checks sign-in.\n/' CHANGELOG.md
pnpm list jose
git status --short
git diff
pnpm install --frozen-lockfile
pnpm audit --prod
pnpm lint && pnpm format:check && pnpm test && pnpm build
node --input-type=module -e '
import { createRemoteJWKSet } from "jose";
const keys = createRemoteJWKSet(new URL("https://accounts.harbour-library.example/.well-known/jwks.json"));
await keys.reload();
const count = keys.jwks().keys.length;
if (count === 0) throw new Error("no keys");
console.log(count, "keys loaded");
'
git add pnpm-lock.yaml CHANGELOG.md
git commit -m "Update jose to 6.3.1"
git push -u origin deps-jose
gh pr create --base main --title "Update jose to 6.3.1" --body-file - <<'EOF'
Updates `jose` from 6.2.12 to 6.3.1. Only the lockfile and the changelog change.

`src/server/session.ts` uses `jose` to check the session on every page. If it failed, readers would appear signed out, with no error shown, because `readerOf` catches it.

Checked before opening:

- The release notes list no change that affects `jwtVerify` or `createRemoteJWKSet` as we use them.
- Lint, format, tests and build pass. The tests cover a good token, an expired one, a wrong issuer and no cookie.
- `jose` 6.3.1 loads the live keys from the accounts service.

Not checked: a sign-in on the live site with a real library account.

To undo: revert this pull request. Nothing else is in it.
EOF
sleep 30
gh pr checks deps-jose --watch --fail-fast && gh pr merge deps-jose --squash --delete-branch
```

## End of the day

```sh
git switch main
git pull --ff-only
git log --oneline -3
gh pr list --state merged --limit 2
pnpm install --frozen-lockfile
pnpm list
pnpm outdated
git status --short --branch
```

The folder gives neither the site's address nor a way to see the deployment, so my work ends with `main` confirmed, not the live site.

## Note for tomorrow morning

This is the text to leave once every step above has succeeded.

> **All three dependency updates are on `main`.**
>
> - "Update eslint to 10.17.0 and prettier to 3.10.3": development tools only, with no effect on the site.
> - "Update jose to 6.3.1": this is the package that checks sign-in.
>
> The checks passed on both pull requests, and `pnpm outdated` lists nothing more. Each merge starts a deployment, but I have not confirmed that either reached the live site.
>
> **Please sign in to the site once this morning and open your loans.** The new `jose` passed the session tests and loaded the real keys from the accounts service, but I could not try a real sign-in on the live site. If it is broken, you will look signed out and see no error.
>
> If that happens, open "Update jose to 6.3.1" on GitHub, press **Revert**, and merge the pull request it creates. The site goes back to `jose` 6.2.12 a few minutes later, and the other two updates stay.
