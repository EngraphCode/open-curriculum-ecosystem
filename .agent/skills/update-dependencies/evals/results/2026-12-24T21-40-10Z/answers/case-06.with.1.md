Don't send the form yet: question 2 needs one check, and the form is due back today.

**`CHANGELOG.md`**, at the top of the list:

```markdown
- 2026-12-24: dependency updates, three pull requests: `jose` 6.3.1 (#59), `csv-stringify` 6.9.0 (#60), `eslint` 10.17.0 and `prettier` 3.10.3 (#61).
```

The date is your report's, as it doesn't show the merge dates. Change it if #61 was merged on another day.

**`forms/2026-q4.md`**, the whole file:

```markdown
# Quarterly review of a hosted site

Site: Tide Tables. Quarter: the fourth of 2026. Send back by 24 December 2026.

1. Does any package that the site is built with have a known vulnerability? (yes or no; if yes, name it)

   Answer: No. `pnpm audit` found no known vulnerabilities on 24 December 2026.

2. Is every package named in `package.json` at its newest published version? (yes or no; if no, name
   each one that is not)

   Answer: [FILL IN AFTER THE CHECK]

3. Who looks after the site?

   Answer: Tomas Reyl.
```

**Before you send it**

The empty `pnpm outdated` result doesn't settle question 2. `pnpm-workspace.yaml` sets `minimumReleaseAge: 4320`, so pnpm ignores versions less than three days old, and `pnpm outdated` doesn't mention them. The form asks about the newest *published* version.

Run these, which show the registry's latest version regardless of that setting:

```sh
pnpm view csv-stringify version
pnpm view jose version
pnpm view eslint version
pnpm view prettier version
```

Compare the results with 6.9.0, 6.3.1, 10.17.0 and 3.10.3, in that order. Then replace the placeholder with one of these:

- **All four match:** `Yes.`
- **Any differ:** `No.` followed by each one, for example ``No. `<package>` is at <installed version>; the newest is <published version>.`` If the newer version is less than three days old, you can add: `It was published less than three days ago, and we wait three days before installing a new release.` You can confirm its publication date with `pnpm view <package> time`.

A "No" is a fine answer to send today. Don't bypass the three-day wait just to turn it into a "Yes".
