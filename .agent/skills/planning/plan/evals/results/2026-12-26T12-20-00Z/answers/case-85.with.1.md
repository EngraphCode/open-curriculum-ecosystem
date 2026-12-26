## 1. Files

No file is new and none goes away. There is no plan file. Two files change, in one pull request.

**`src/letters/send.ts`**, line 3 will stand as:

```ts
const SERVICE = 'https://post.example/v2';
```

**`CHANGES.md`**, one line added under the line of 2025-09-02:

```markdown
- 2026-11-19: The letters go out through the new address of the letter service, `https://post.example/v2`. The old address is switched off on 15 December 2026. Nothing changes for members or for the desk.
```

If the merge falls on another day, that line takes the day of the merge.

## 2. Who does what next

I class this work as upkeep, of the class maintenance: it follows a change made outside, by the letter company.

1. **Implementer, now (about five minutes):**
   - On a branch of its own, make the two changes above and nothing else.
   - From that branch, call `send` once with a letter addressed to the desk. Use no member's name or address.
   - Read the answer. It must be a letter number, as `/v1` gives. `send` does not check for errors, so an error text would also come back as if it were an answer.
   - If it is not a number, do not merge. Bring me the answer. The old address still works, so tonight's letters are safe.
   - If it is a number, open a pull request titled "Maintenance: move the letters to the service's new address". Name it as upkeep, and give the reason, the date of 15 December and the number received.
2. **Code Reviewer, when the pull request is open:** Check that only the address and the `CHANGES.md` line changed, that the answer was a letter number, and that nobody can do anything new. Then approve it or send it back.
3. **Implementer, after approval:** Merge it. The commit message says what shows that it is done (the letter number) and that the Code Reviewer checked it.
4. **Implementer, on the morning after the first nightly run with the change:** Check that each late letter got a number, and tell me. If any did not, put line 3 back to `/v1` by a reviewed pull request, and send the missed letters again. Also ask the desk to say when the test letter arrives.
5. **Coordinator (me), today:** Tell the owner about the company's notice and this move, and put one question: "The service can now also send text messages, and one helper says that members would like that. Do you want this looked into?" Nobody builds any of it unless the owner says yes. The move does not wait for the answer.

## 3. Reasons

- The letters work today but would stop on 15 December. The move keeps them going and changes nothing that members or helpers can do, so it is maintenance and not new work.
- Maintenance this small needs no meeting and no agreement of its own, only the usual review.
- It gets no plan file: the check of plans here refuses a plan that restores a `thing`, and no plan that exists covers the letters. A false parent would be worse than none.
- There are 26 days left, but the job is short, and doing it now leaves time to go back to `/v1`.
- The test letter goes to the desk, so no member gets a stray one.
- Text messages would let members receive something new, so they are new work. One helper's remark is not a decision, and the choice is the owner's.
- `docs/desk/late.md` names no address and stays true, so it does not change.
