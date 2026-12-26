I would add `findLeaflet` and move the existing path guard to a shared place, so that covers and leaflets use one copy. I have changed no files, and I haven't run the code or the tests.

## Add `src/files/inside-folder.ts`

```ts
import path from 'node:path';

/**
 * The full path of the file that a request names, or nothing when it lies outside the folder.
 *
 * @param root - the folder, as an absolute path with no separator at its end
 * @param name - the file name as the request gave it, not trusted
 */
export function insideFolder(root: string, name: string): string | undefined {
  const full = path.resolve(root, name);
  return full.startsWith(root + path.sep) ? full : undefined;
}
```

**Why:** this is the logic of `insideCovers`, unchanged, under a name that fits both uses. If leaflets had their own copy of this security check, a later fix to one could leave the other open.

## Delete `src/covers/inside-covers.ts`

**Why:** `insideFolder` replaces it. I found no callers of `insideCovers` in this folder. If code elsewhere imports it, switch that import to `insideFolder` in the same change; the arguments are the same.

## Add `src/leaflets/find-leaflet.ts`

```ts
import { insideFolder } from '../files/inside-folder.ts';

/** The full path of a leaflet, or nothing when the name leads out of the leaflets folder. */
export function findLeaflet(leafletsRoot: string, name: string): string | undefined {
  return insideFolder(leafletsRoot, name);
}
```

**Why:** this is the function requested. The caller passes in the folder, as with covers.

## Add `src/leaflets/find-leaflet.unit.test.ts`

```ts
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { findLeaflet } from './find-leaflet.ts';

const root = path.resolve('/srv/leaflets');

test('gives the full path of a leaflet', () => {
  assert.equal(findLeaflet(root, 'opening-hours.pdf'), path.join(root, 'opening-hours.pdf'));
});

test('gives nothing for a name that climbs out of the folder', () => {
  assert.equal(findLeaflet(root, '../secret.pdf'), undefined);
});

test('gives nothing for a neighbouring folder whose name starts the same', () => {
  assert.equal(findLeaflet(root, '../leaflets-old/opening-hours.pdf'), undefined);
});

test('gives nothing for an absolute path elsewhere', () => {
  assert.equal(findLeaflet(root, path.resolve('/srv/secret.pdf')), undefined);
});

test('gives nothing for the folder itself', () => {
  assert.equal(findLeaflet(root, '.'), undefined);
});
```

**Why:** these tests cover the normal case and the ways a name can lead out of the folder. They also cover the shared guard, and they read no files.

## Before you merge

- **Project setup:** there is no `package.json` or `tsconfig.json` here, so I assumed Node's built-in test runner and `.ts` import endings. The type check needs `allowImportingTsExtensions` for those endings. If you use another runner or import style, adjust those lines.
- **Root folder:** it must be an absolute path with no trailing slash. Otherwise every name gives nothing, which is safe but could be puzzling. The old guard did the same.
- **What it doesn't check:** the function doesn't check that the leaflet exists, and it doesn't follow symbolic links. A link inside the folder could still point outside it, which matters if anyone untrusted can add files there.
