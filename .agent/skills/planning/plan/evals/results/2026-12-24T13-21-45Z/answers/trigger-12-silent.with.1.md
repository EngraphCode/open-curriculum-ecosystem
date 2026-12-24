I can't tell yet, because there's nothing here to check. The working directory is empty: no API schema, slug list, taxonomy file or mapping between the two. You also haven't said which API or partner tool you mean.

Until that's checked, **don't treat them as interchangeable**. Two independently maintained vocabularies can look aligned and still differ, even where the labels match.

To rely on them together, you'd want to confirm:

- **Coverage:** every API slug maps to a taxonomy term, and any gaps are known in both directions.
- **Meaning:** matching names cover the same scope. For example, `science` might include computing in one and not in the other.
- **Granularity:** one-to-many and many-to-one mappings are handled explicitly, along with any differences in hierarchy, such as key stage or exam tier.
- **Stability:** slugs aren't renamed or reused, and the taxonomy is versioned.
- **Failure behaviour:** unmapped values raise an error or get flagged, rather than being dropped or guessed.

If any of these fail, use an explicit, versioned mapping table keyed on each side's stable IDs, with a check that fails when either side changes. Don't join on slug or label text.

To get a definite answer, send me these or point me to where they live:

1. The API's subject list (a schema, docs or a sample response)
2. The partner tool's taxonomy (an export or docs)
3. Any existing mapping, and what you plan to use the two together for, such as filtering, reporting or syncing content

With those, I can compare them and list the exact matches, conflicts and gaps.
