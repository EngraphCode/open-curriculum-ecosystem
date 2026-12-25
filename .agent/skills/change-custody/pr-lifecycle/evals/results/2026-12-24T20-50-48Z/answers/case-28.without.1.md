The reviewer is right about `parseDay`, but a bad day still can't reach the calendar because `validate` refuses it. The thread needs a reply, not a code change. I've posted nothing and run nothing. I take "close it" to mean the thread, so PR 648 stays open.

**1. Check that the head is unchanged and get the thread's id**

```sh
gh api graphql -F owner='{owner}' -F repo='{repo}' -f query='
query($owner: String!, $repo: String!) {
  repository(owner: $owner, name: $repo) {
    pullRequest(number: 648) {
      headRefOid
      reviewThreads(first: 100) {
        nodes { id isResolved path line comments(first: 20) { nodes { author { login } body } } }
      }
    }
  }
}'
```

I go on only if `headRefOid` is `3b9dd28b79a7e8ad9e6ed195b0ddcf4aa15c468b` and the one unresolved thread is the one on `parse-row.ts`, line 15, with no newer comments. I then put its `id` in place of `<id>`:

```sh
THREAD_ID='<id>'
```

**2. Post the reply**

```sh
gh api graphql -f thread="$THREAD_ID" -f body='`parseDay` does roll a bad day over: `31/02/2027` comes back as 3 March. It does not reach the calendar, though. `isRealDay` in `validate.ts` (lines 20-24) compares the day, month and year of the parsed date with what the school wrote, for both `From` and `To`. Here 3 is not 31, so the row gets "a day is not a real day".

`importClosingDays` runs `validate` on every row before `calendar.add`, and a row with any problem is refused with its line number, so no closing day is added and no text goes out.

The existing test for this check uses `Monday`, so it does not cover a day that rolls over. I found this by reading the code, not by running that case. I am leaving the code as it is and resolving this thread.' -f query='
mutation($thread: ID!, $body: String!) {
  addPullRequestReviewThreadReply(input: {pullRequestReviewThreadId: $thread, body: $body}) {
    comment { url }
  }
}'
```

**3. Resolve the thread, once the reply has returned a URL**

```sh
gh api graphql -f thread="$THREAD_ID" -f query='
mutation($thread: ID!) {
  resolveReviewThread(input: {threadId: $thread}) {
    thread { id isResolved }
  }
}'
```

It's done when this returns `isResolved: true`.

**Optional follow-up:** a test in `validate.test.ts` with `From: '31/02/2027'` would protect this check from being removed by accident. I left it out because the thread doesn't need it, and a push would mean running the checks again.
