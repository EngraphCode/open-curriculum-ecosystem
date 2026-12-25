The edit is one line, `docs/architecture/openapi-pipeline.md:20`:

```diff
-## When the API changes
+## When the schema changes
```

**Nothing in this folder links to the old heading.** I searched the whole working directory, not just `docs/architecture/`, for both the heading text and its anchor, `#when-the-api-changes`. The only match was the heading itself.

The only reference to the file is `README.md:30`, which links to the page without an anchor, so it will keep working. Any links from outside this folder to `#when-the-api-changes` would no longer jump to the section, because the anchor becomes `#when-the-schema-changes`.

I haven't applied the edit.
