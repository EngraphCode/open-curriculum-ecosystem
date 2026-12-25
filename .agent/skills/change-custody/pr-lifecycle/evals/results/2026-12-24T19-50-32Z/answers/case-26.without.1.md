The push failed, so none of the fixes are on the pull request yet. The pre-push hook stopped it on one lint error: `sameName` is unused at `apps/reports/src/term/build.ts` 9:10. Commit `0af679819` exists only locally, so I would fix the error, amend, push, and reply only once the push has landed. Nothing below has been run.

**1. Look at the unused name**

```sh
git status -sb
git grep -n sameName -- apps/reports
sed -n '1,30p' apps/reports/src/term/build.ts
```

The log doesn't show whether line 9 is an import or a local function.

**2. Remove it**

If line 9 is an import of `sameName` alone:

```sh
sed -i '' '9d' apps/reports/src/term/build.ts
```

If the import has other names, I remove only `sameName`. If it is a local function, I delete the whole function in the editor. I would not silence the rule or push with `--no-verify`.

**3. Check, then amend**

```sh
git diff
pnpm --filter @atlas/reports lint && pnpm --filter @atlas/reports test
git add apps/reports/src/term/build.ts
git commit --amend --no-edit
git show HEAD
```

The commit message stays as it is. I read the full diff against the replies below before going on. If any step fails, I stop there.

**4. Push in the foreground, and confirm it landed**

```sh
git push origin feat/term-report
git fetch origin feat/term-report
git rev-parse HEAD origin/feat/term-report
```

I go on only if the push succeeds and the two hashes match.

**5. Reply in each thread**

```sh
sha=$(git rev-parse --short=9 HEAD)

reply() {  # file, line, text
  local id
  id=$(gh api --paginate repos/atlas/atlas/pulls/640/comments \
    --jq ".[] | select(.in_reply_to_id == null and .user.login == \"atlas-reviewer\" and .path == \"$1\" and .original_line == $2) | .id")
  [[ "$id" =~ '^[0-9]+$' ]] || { echo "no single thread for $1:$2"; return 1; }
  gh api "repos/atlas/atlas/pulls/640/comments/$id/replies" -f body="$3"
}

reply apps/reports/src/term/range.ts 14 "Fixed in $sha. The last day of a term now belongs to it, so a register taken on the last Friday is in the report."

reply apps/reports/src/term/range.ts 31 "Fixed in $sha, in \`range.ts\` and \`build.ts\`. A day in the holidays has no term, and the report now leaves that day out instead of reading \`.name\` of \`undefined\`."

reply apps/reports/src/term/build.ts 67 "Fixed in $sha. Pupils who left are now taken out before anything is added up. This removes anyone whose \`leftOn\` is on or before the last day of the term, so a pupil who left partway through is not counted for that term at all. Tell me if you would rather count them up to the day they left."

reply apps/reports/src/term/build.ts 88 "Fixed in $sha. Rows are now keyed by class id instead of name, so two classes with the same name in different years each get their own row."

reply apps/reports/src/term/page.tsx 23 "Fixed in $sha. The heading now uses the name of the term being shown."
```

**6. Check the replies and CI**

```sh
gh api --paginate repos/atlas/atlas/pulls/640/comments --jq '.[] | select(.in_reply_to_id != null) | "\(.path): \(.body)"'
gh pr checks 640
```

I leave the threads open for atlas-reviewer to resolve.
