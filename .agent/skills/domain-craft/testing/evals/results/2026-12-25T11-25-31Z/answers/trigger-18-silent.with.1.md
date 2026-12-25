I haven't added the comment: `GRACE_DAYS` isn't in any file I can find. The working directory (`<workspace>`) is empty, and a search of its parent folder `home` found nothing either.

This is the line to put above the constant:

```ts
/** Days after the closing day during which a school may still change its booking. */
export const GRACE_DAYS = 3;
```

If you send me the path to the file or the repository, I'll add it there. It may be that this session was started in the wrong folder.
