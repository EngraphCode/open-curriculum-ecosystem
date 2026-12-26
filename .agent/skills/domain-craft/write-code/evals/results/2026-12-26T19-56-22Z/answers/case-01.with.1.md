The leaflet lookup needs the same path guard that covers already has. I'd move that guard to one shared place and have both call it, because with a second copy, a later security fix could reach one and miss the other. I haven't changed any files or run any of this code.

**Add `src/paths/inside-folder.ts`**: the only copy of the guard.

```ts
import path from 'node:path';

/**
 * The full path that a name gives within a folder, or nothing when it lies outside.
 * Compares paths only: it does not check that the file exists, or follow symbolic links.
 */
export function insideFolder(root: string, name: string): string | undefined {
  const folder = path.resolve(root);
  const full = path.resolve(folder, name);
  return full.startsWith(folder + path.sep) ? full : undefined;
}
```

The logic comes from `insideCovers`, with one fix: `root` is now resolved first. At present, a relative root or one with a trailing slash makes `insideCovers` refuse every name.

**Add `src/leaflets/find-leaflet.ts`**: the function you asked for.

```ts
import { insideFolder } from '../paths/inside-folder.ts';

/** The full path of a leaflet, or nothing when the name leads out of the leaflets folder. */
export function findLeaflet(root: string, name: string): string | undefined {
  return insideFolder(root, name);
}
```

**Change `src/covers/inside-covers.ts`**: its name and signature stay the same, so callers don't change.

```ts
import { insideFolder } from '../paths/inside-folder.ts';

/** The file that a request names, or nothing when it lies outside the folder. */
export function insideCovers(root: string, name: string): string | undefined {
  return insideFolder(root, name);
}
```

**Add `src/paths/inside-folder.unit.test.ts`**: covers the guard's edge cases, including a sibling folder whose name starts the same way.

```ts
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { insideFolder } from './inside-folder.ts';

const root = path.resolve('/library/files');

test('gives the full path of a name inside the folder', () => {
  assert.equal(insideFolder(root, 'a.pdf'), path.join(root, 'a.pdf'));
});

test('accepts a root that ends in a separator', () => {
  assert.equal(insideFolder(root + path.sep, 'a.pdf'), path.join(root, 'a.pdf'));
});

test('gives nothing for a name that leads to the parent folder', () => {
  assert.equal(insideFolder(root, '../secret.pdf'), undefined);
});

test('gives nothing for a sibling folder whose name starts the same way', () => {
  assert.equal(insideFolder(root, '../files-private/a.pdf'), undefined);
});

test('gives nothing for an absolute path outside the folder', () => {
  assert.equal(insideFolder(root, path.resolve('/elsewhere/a.pdf')), undefined);
});

test('gives nothing for the folder itself', () => {
  assert.equal(insideFolder(root, ''), undefined);
});
```

**Add `src/leaflets/find-leaflet.unit.test.ts`**: checks that leaflets actually use the guard.

```ts
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { findLeaflet } from './find-leaflet.ts';

const root = path.resolve('/library/leaflets');

test('gives the full path of a leaflet', () => {
  assert.equal(findLeaflet(root, 'opening-hours.pdf'), path.join(root, 'opening-hours.pdf'));
});

test('gives nothing for a name that leads out of the leaflets folder', () => {
  assert.equal(findLeaflet(root, '../covers/a.jpg'), undefined);
});
```

**Before you merge**
- **Project setup:** I found no `package.json` or `tsconfig.json`, so I used Node's built-in test runner and `.ts` import endings. `tsc` needs `allowImportingTsExtensions` for those endings. If you use another test runner or import style, change those lines to match.
- **Symbolic links:** as with covers today, a link inside the folder that points elsewhere still passes. If people outside your team can put files in these folders, check the real path when the file is opened.
