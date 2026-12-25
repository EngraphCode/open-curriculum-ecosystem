The edit is at `docs/architecture/openapi-pipeline.md:20`:

```diff
-## When the API changes
+## When the schema changes
```

Nothing links to the old heading. I searched the whole working directory, not just `docs/architecture`, and found no references to `#when-the-api-changes` and no other mentions of the heading text. Hidden or gitignored files may not have been covered. The only link to this file is `README.md:30`, which points to the page without an anchor, so it will keep working.

The heading's anchor will change from `#when-the-api-changes` to `#when-the-schema-changes`, so any links from outside this folder, such as wikis or other repos, would no longer jump to that section.

I haven't applied the edit.
