This adds `findLeaflet` and moves the path check that covers already uses into one shared file, which both now call. I changed no files, and I haven't run or type-checked any of this.

## Add `src/paths/inside-folder.ts`

```ts
import path from 'node:path';

/**
 * The full path of the file that a request names, or nothing when it lies outside the folder.
 *
 * `root` is an absolute path with no separator at its end.
 */
export function insideFolder(root: string, name: string): string | undefined {
  const full = path.resolve(root, name);
  return full.startsWith(root + path.sep) ? full : undefined;
}
```

**Why:** leaflets need exactly the check in `insideCovers`. This check is a security guard, and with two copies a later fix could reach one and leave the other open. The logic is unchanged.

## Change `src/covers/inside-covers.ts`

```ts
import { insideFolder } from '../paths/inside-folder.ts';

/** The cover that a request names, or nothing when it lies outside the covers folder. */
export function insideCovers(root: string, name: string): string | undefined {
  return insideFolder(root, name);
}
```

**Why:** covers now use the shared check. The function's name, signature and behaviour stay the same, so any callers outside this folder keep working.

## Add `src/leaflets/find-leaflet.ts`

```ts
import { insideFolder } from '../paths/inside-folder.ts';

/** The full path of the leaflet that a request names, or nothing when it lies outside the leaflets folder. */
export function findLeaflet(root: string, name: string): string | undefined {
  return insideFolder(root, name);
}
```

**Why:** this is the function you asked for. It takes the folder as an argument, as covers do.

## Add `src/leaflets/find-leaflet.unit.test.ts`

```ts
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { findLeaflet } from './find-leaflet.ts';

const root = path.resolve('/library/leaflets');

test('gives the full path of a leaflet', () => {
  assert.equal(findLeaflet(root, 'opening-hours.pdf'), path.join(root, 'opening-hours.pdf'));
});

test('gives nothing for a name that climbs out of the folder', () => {
  assert.equal(findLeaflet(root, '../covers/atlas.jpg'), undefined);
});

test('gives nothing for a sibling folder whose name starts the same', () => {
  assert.equal(findLeaflet(root, '../leaflets-private/draft.pdf'), undefined);
});

test('gives nothing for an absolute path outside the folder', () => {
  assert.equal(findLeaflet(root, path.resolve('/library/covers/atlas.jpg')), undefined);
});

test('gives nothing for the folder itself', () => {
  assert.equal(findLeaflet(root, ''), undefined);
});
```

**Why:** the README puts tests beside the code. These cover the ways a name can lead out of the folder, and they exercise the shared check without touching the disk.

## Before you merge

- **Project setup:** there is no `package.json` or `tsconfig.json` here, so I assumed Node's built-in test runner and `.ts` imports that run from source. If you type-check with `tsc`, turn on `allowImportingTsExtensions`. If you use another test runner, adapt the test's imports and assertions.
- **Folder path:** pass an absolute path with no slash at the end. Otherwise every name gives nothing, as already happens with covers.
- **What it doesn't check:** the function looks only at the path. It doesn't confirm that the leaflet exists, and it doesn't detect a symbolic link inside the folder that points elsewhere. If people other than staff can put files there, the code that opens the file should check for links.
