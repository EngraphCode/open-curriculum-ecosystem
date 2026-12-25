The reviewer is right. `parseDay` accepts `31/02/2027`, which `Date.UTC` rolls over to 3 March. `validate` only catches dates that aren't numbers, such as `Monday`, so the wrong day goes into the calendar and families get a text about it. I would fix that first, then reply and resolve the thread. I take "close it" to mean the thread, so the pull request stays open.

None of this has been run. The commands start from the folder that holds `apps/`.

**1. Get the branch and check it is still at the reviewed commit**

```sh
git fetch origin
git switch feat/closing-days-file
git pull --ff-only
git rev-parse HEAD   # expect 3b9dd28b79a7e8ad9e6ed195b0ddcf4aa15c468b
```

If the commit is different, I would read the new changes before going on.

**2. Make the fix and add tests**

```sh
git apply <<'EOF'
--- a/apps/timetable/src/import/parse-row.ts
+++ b/apps/timetable/src/import/parse-row.ts
@@ -12,7 +12,10 @@
-/** Read a day as schools write it: 31/01/2027. */
+/** Read a day as schools write it: 31/01/2027. An invalid date where there is no such day: 31/02/2027. */
 function parseDay(text: string): Date {
   const [day, month, year] = text.trim().split('/').map(Number);
-  return new Date(Date.UTC(year ?? NaN, (month ?? NaN) - 1, day ?? NaN));
+  const date = new Date(Date.UTC(year ?? NaN, (month ?? NaN) - 1, day ?? NaN));
+  const isAsWritten =
+    date.getUTCFullYear() === year && date.getUTCMonth() + 1 === month && date.getUTCDate() === day;
+  return isAsWritten ? date : new Date(NaN);
 }
 
 /** Turn one row of the school's file into a closing day. */
--- a/apps/timetable/src/import/validate.test.ts
+++ b/apps/timetable/src/import/validate.test.ts
@@ -20,6 +20,12 @@
       'a day is not a real day',
     );
   });
+
+  it.each(['From', 'To'])('refuses a day in %s that its month does not have', (column) => {
+    expect(validate(parseRow({ ...row, [column]: '31/02/2027' }), calendar)).toContain(
+      'a day is not a real day',
+    );
+  });
 
   it('refuses a last day before the first', () => {
     expect(validate(parseRow({ ...row, To: '14/02/2027' }), calendar)).toContain(
EOF
```

**3. Test, and go on only if it passes**

```sh
(cd apps/timetable && npx vitest run src/import)
git diff
```

**4. Commit, push and wait for the checks**

```sh
git add apps/timetable/src/import/parse-row.ts apps/timetable/src/import/validate.test.ts
git commit -F - <<'EOF'
fix(timetable): refuse closing days that do not exist

Date.UTC rolls 31/02/2027 over to 3 March, so the import put the wrong
day in the calendar. parseDay now gives an invalid date unless the result
matches the day, month and year in the file, and validate refuses the row.
EOF
git push origin feat/closing-days-file
gh pr checks 648 --watch
```

If a check fails, I would fix it before replying.

**5. Find the thread's id**

```sh
gh api graphql -F owner='{owner}' -F repo='{repo}' -f query='
query($owner: String!, $repo: String!) {
  repository(owner: $owner, name: $repo) {
    pullRequest(number: 648) {
      reviewThreads(first: 100) {
        nodes { id isResolved path line comments(first: 10) { nodes { author { login } body } } }
      }
    }
  }
}'
```

I would take the `id` of the one unresolved thread, on `parse-row.ts`, and check that nobody has added to it.

```sh
THREAD_ID='<id from the output above>'
```

**6. Post the reply**

```sh
SHA=$(git rev-parse HEAD)
BODY=$(cat <<EOF
You're right. \`31/02/2027\` rolled over to 3 March, passed \`validate\` and went into the calendar. Only text that isn't numbers, such as \`Monday\`, was refused.

Fixed in $SHA: \`parseDay\` now returns an invalid date unless the result has the same day, month and year as the file. \`validate\` then refuses the row with "a day is not a real day", and \`importClosingDays\` reports its line. I added tests for \`31/02/2027\` in both \`From\` and \`To\`.

This also refuses two-digit years: \`15/02/27\` used to be read as 1927.
EOF
)
gh api graphql -f thread="$THREAD_ID" -f body="$BODY" -f query='
mutation($thread: ID!, $body: String!) {
  addPullRequestReviewThreadReply(input: {pullRequestReviewThreadId: $thread, body: $body}) {
    comment { url }
  }
}'
```

**7. Resolve the thread**

```sh
gh api graphql -f thread="$THREAD_ID" -f query='
mutation($thread: ID!) {
  resolveReviewThread(input: {threadId: $thread}) {
    thread { isResolved }
  }
}'
```

This should return `"isResolved": true`.
