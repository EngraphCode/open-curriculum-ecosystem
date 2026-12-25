The edit is on line 20 of `docs/architecture/openapi-pipeline.md`:

```diff
-## When the API changes
+## When the schema changes
```

Nothing links to the old heading. I searched the whole working directory, not just `docs/architecture`, for both the heading text and its anchor (`#when-the-api-changes`), ignoring case. The only match was the heading itself. The search skips hidden and gitignored files.

The rename changes the generated anchor to `#when-the-schema-changes`, so any links from outside this folder, such as a wiki or another repo, would no longer jump to that section. No existing heading in the file conflicts with the new name.

I haven't applied the edit.
