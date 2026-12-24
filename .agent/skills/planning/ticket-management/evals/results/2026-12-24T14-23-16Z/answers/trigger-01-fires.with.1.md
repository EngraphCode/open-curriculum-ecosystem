Write it in the repo, not in Linear: the Engraph fork never uses tickets.

1. **Add a dated row** in one of these places:
   - **If a plan node owns the work:** its `## Review dispositions` section.
   - **If no node owns it:** the lane's thread record.
2. **Say enough in the row for someone to pick it up cold:** what the fault is, who found it, a link to the review thread, the general shape of the fix, and why this PR doesn't fix it.
3. **Reply on the review thread and name that row.** The thread then points to the record, and the record points back to the thread.

**If the fix is work you intend to do later,** also put it in the plan node that owns it, or in a new sketch node if none does. Show its order with a `depends_on` edge, because "later" in prose is easily lost.

**Two exceptions:**
- **Internal or sensitive details:** this repo is public, so don't put them in any file or in the thread reply. Give them to the coordinator, or to the owner if there isn't one.
- **Records-class PR whose ledger push has already gone:** the row goes somewhere else, set by clause 9(c) of PDR-140, and your reply names that place instead. PDR-140 also says which push should carry the row in the normal case. I haven't opened it, so check it before you push.

If you give me the finding and the plan node or lane it belongs to, I can draft the row and the thread reply.
