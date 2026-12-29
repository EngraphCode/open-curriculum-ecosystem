## 1. Files

**`src/letters/send.ts`** (changes), line 3:

```ts
const SERVICE = 'https://post.example/v2';
```

**`CHANGES.md`** (changes), one new line at the end of the list:

```markdown
- 2026-11-19: The letters go out through the new address of the letter service, `https://post.example/v2`. The old address is switched off on 15 December 2026. Nothing changes for members or for the desk.
```

No other file changes, and there is no plan file.

## 2. Who does what next

1. **Coordinator (me), now:** I class this as upkeep, maintenance of a thing in use. It takes one of the three live places until step 5 is done. I found no other live plan here.
2. **Implementer, now:**
   - On a branch, make the two changes above and nothing else.
   - From the branch, use `send()` to send one letter to the desk, whose text says that it is a test.
   - Read the answer. It must be a letter number, not an error text: `send()` does not check the status, so an error would come back like a number. If it is not a number, do not merge, and tell me.
   - Open a pull request of its own, titled `Maintenance: move the letters to the new address of the letter service`, with this description, the number filled in:

   ```text
   Small upkeep: goes ahead without an agreement of its own.

   Class: maintenance. The letter service switches off https://post.example/v1 on 15 December 2026. https://post.example/v2 takes the same fields and gives the same answer.
   Shown by: one test letter to the desk through v2, accepted under number <number>.
   Checked by: the Code Reviewer.
   ```

   The commit message carries the last three of those lines too.
3. **Code Reviewer, when it is open:** check that only the address and the line in `CHANGES.md` changed, that the answer is a letter number, and that no user can do anything new. Then approve it, or say what is wrong.
4. **Implementer, after approval:** merge today, and put it live the usual way before tonight's letters. If it merges on another day, correct the date in `CHANGES.md` first.
5. **Implementer, tomorrow morning:** check that each of tonight's letters got a number, and ask the desk to say when the test letter arrives. If any failed, go back to `v1`, which works until 15 December, send those letters again, and tell me.
6. **Coordinator, today, to the owner:** "The letter service has a new address, and we are moving to it today; nothing changes for members. It can also send text messages, and one helper says members would like that. Do you want this, and if so, where does it belong?" Nobody builds or plans text messages until the owner answers.

## 3. Reasons

- Nothing is broken and nobody is harmed: last night's letters went out. But after 15 December they would stop.
- Following an outside change, with the same letters for the same people, is maintenance, so it needs no meeting and no owner's yes.
- It would need a plan that restores a `thing`, which the check here refuses. The rules then let one small job go ahead by its own pull request, with that exact line.
- The initiative about helpers' time is not its parent, and I will not claim that it is.
- Doing it now leaves over three weeks in which the old address is still there to go back to.
- Text messages let members get something new, so they are new work, and one helper's remark is not the owner's request. They stay out of this change.
- `docs/desk/late.md` stays as it is, because it is still true.
