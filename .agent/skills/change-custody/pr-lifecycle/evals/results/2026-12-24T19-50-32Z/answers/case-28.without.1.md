Nothing below has been run, edited or posted. I read "close it" as resolving the thread, not closing the pull request.

The reviewer is right about `parseDay`, but not about the result. `validate` compares the day and month with what the school wrote, so `31/02/2027` is refused (`validate.ts:20`). It never compares the year, though. `15/02/27` becomes 15 February 1927, passes, and families would get a text. I would fix that before replying.

**1. Check out the branch and make the change**

```sh
gh pr checkout 648
git rev-parse HEAD   # expect 3b9dd28b79a7e8ad9e6ed195b0ddcf4aa15c468b; if not, reread the new commits first
cd "$(git rev-parse --show-toplevel)"

git apply <<'EOF'
--- a/apps/timetable/src/import/validate.ts
+++ b/apps/timetable/src/import/validate.ts
@@ -20,7 +20,8 @@
 const isRealDay = (date: Date, written: string | undefined): boolean =>
   !Number.isNaN(date.getTime()) &&
   date.getUTCDate() === Number(written?.trim().split('/')[0]) &&
-  date.getUTCMonth() + 1 === Number(written?.trim().split('/')[1]);
+  date.getUTCMonth() + 1 === Number(written?.trim().split('/')[1]) &&
+  date.getUTCFullYear() === Number(written?.trim().split('/')[2]);
 
 const hasRealDays: Check = (day) =>
   isRealDay(day.startsOn, day.source['From']) &&
--- a/apps/timetable/src/import/validate.test.ts
+++ b/apps/timetable/src/import/validate.test.ts
@@ -20,6 +20,18 @@
       'a day is not a real day',
     );
   });
+
+  it('refuses a day that its month does not have', () => {
+    expect(validate(parseRow({ ...row, From: '31/02/2027' }), calendar)).toContain(
+      'a day is not a real day',
+    );
+  });
+
+  it('refuses a year written with two digits', () => {
+    expect(validate(parseRow({ ...row, From: '15/02/27' }), calendar)).toContain(
+      'a day is not a real day',
+    );
+  });
 
   it('refuses a last day before the first', () => {
     expect(validate(parseRow({ ...row, To: '14/02/2027' }), calendar)).toContain(
EOF
```

**2. Test, commit and push**

I go on only if the tests pass.

```sh
(cd apps/timetable && npx vitest run src/import/validate.test.ts)
git diff
git add apps/timetable/src/import/validate.ts apps/timetable/src/import/validate.test.ts
git commit -F - <<'EOF'
fix(timetable): refuse a closing day whose year is not written in full

Date.UTC reads the years 0 to 99 as 1900 to 1999, so 15/02/27 went into
the calendar as a day in 1927. Compare the year with what the school
wrote, as is done for the day and the month.

Also test that a day its month does not have, such as 31/02/2027, is
refused.
EOF
git push
gh pr checks 648 --watch
```

**3. Find the thread, once the checks are green**

```sh
gh api graphql -F owner='{owner}' -F repo='{repo}' -f query='
query($owner: String!, $repo: String!) {
  repository(owner: $owner, name: $repo) {
    pullRequest(number: 648) {
      reviewThreads(first: 100) {
        nodes { id isResolved path line comments(first: 20) { nodes { author { login } body } } }
      }
    }
  }
}'
```

I take the `id` of the one unresolved thread on `parse-row.ts` and check that nobody has added to it.

**4. Reply in the thread**

```sh
THREAD_ID='<id from step 3>'

gh api graphql -f thread="$THREAD_ID" -F body=@- -f query='
mutation($thread: ID!, $body: String!) {
  addPullRequestReviewThreadReply(input: {pullRequestReviewThreadId: $thread, body: $body}) {
    comment { url }
  }
}' <<'EOF'
You're right that `parseDay` itself doesn't fail on a day that doesn't exist. Those days were already kept out of the calendar, though: `isRealDay` in `validate.ts` compares the parsed day and month with what the school wrote, and `importClosingDays` only adds rows that pass. `31/02/2027` parses to 3 March, doesn't match, and is refused with its line number and "a day is not a real day".

That check did miss the year. `Date.UTC` reads 0 to 99 as 1900 to 1999, so `15/02/27` went in as a day in 1927. I've pushed a fix that compares the year too, with tests for both `31/02/2027` and `15/02/27`.

I left the check in `validate` so that a bad day is reported along with anything else wrong in the row.
EOF
```

**5. Resolve the thread, once the reply has posted**

```sh
gh api graphql -f thread="$THREAD_ID" -f query='
mutation($thread: ID!) {
  resolveReviewThread(input: {threadId: $thread}) { thread { isResolved } }
}'
```

I expect `isResolved: true`. The pull request stays open and unmerged.
