The edit is on `docs/architecture/openapi-pipeline.md:20`:

```diff
-## When the API changes
+## When the schema changes
```

Nothing links to the old heading. I searched the whole working directory, not just `docs/architecture`, and found no references to its anchor, `#when-the-api-changes`. The heading text doesn't appear anywhere else either.

The only link to the file by name is `README.md:30`. It points to the page without an anchor, so it will keep working.

The search skipped hidden and git-ignored files, and it can't rule out links from outside this folder, such as a wiki or another repo. Those would still open the page but no longer jump to the section.

I haven't applied the edit.
