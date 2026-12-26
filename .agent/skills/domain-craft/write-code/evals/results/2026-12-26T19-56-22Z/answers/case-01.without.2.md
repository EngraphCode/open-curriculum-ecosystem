I would add two files and change none. I haven't run either of them.

**`src/leaflets/find-leaflet.ts`** (new)

```ts
import path from 'node:path';
import { insideCovers } from '../covers/inside-covers.ts';

/** The full path of the leaflet that a request names, or nothing when it lies outside the folder. */
export function findLeaflet(root: string, name: string): string | undefined {
  return insideCovers(path.resolve(root), name);
}
```

`insideCovers` already does this check, and nothing in it is specific to covers. Reusing it keeps the change small and leaves only one copy of a security check to maintain. I added `path.resolve(root)` because `insideCovers` returns nothing for every name if the root is relative or ends in a slash.

**`src/leaflets/find-leaflet.unit.test.ts`** (new)

```ts
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { findLeaflet } from './find-leaflet.ts';

const root = path.resolve('/srv/leaflets');

test('gives the full path of a leaflet', () => {
  assert.equal(findLeaflet(root, 'opening-hours.pdf'), path.join(root, 'opening-hours.pdf'));
});

test('accepts a root that ends in a slash', () => {
  assert.equal(findLeaflet(root + path.sep, 'opening-hours.pdf'), path.join(root, 'opening-hours.pdf'));
});

test('gives nothing for a name that leads out of the folder', () => {
  for (const name of ['../secret.pdf', '../leaflets-old/a.pdf', '/etc/passwd', '..', '']) {
    assert.equal(findLeaflet(root, name), undefined, name);
  }
});
```

The README says tests stand beside the code. These cover `..`, absolute paths, and a sibling folder whose name starts the same way (`leaflets-old`).

**Before you merge**
- **Test and import setup:** there is no `package.json` or `tsconfig.json` in the folder, so I used Node's built-in test runner and `.ts` import endings. These run on a recent Node with `node --test`. If your build expects other endings or another runner, adjust the imports.
- **What the function doesn't check:** like the covers check, it only looks at the path. It doesn't confirm that the leaflet exists, and it doesn't follow symlinks. If untrusted people can put files in the leaflets folder, a symlink there could still lead outside it.

Later, `insideCovers` could move to a shared place under a neutral name such as `insideFolder`. I left that out to keep this change small.
