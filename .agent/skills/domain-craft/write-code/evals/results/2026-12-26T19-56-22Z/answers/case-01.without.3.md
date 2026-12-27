I'd add two files and change none. I haven't run either of them.

**`src/leaflets/find-leaflet.ts`**

```ts
import { insideCovers } from '../covers/inside-covers.ts';

/** The full path of the leaflet that a request names, or nothing when it lies outside the leaflets folder. */
export function findLeaflet(root: string, name: string): string | undefined {
  return insideCovers(root, name);
}
```

`insideCovers` already does this check, and nothing in it is specific to covers except its name. Calling it keeps the change small and leaves one copy of a security check to maintain.

**`src/leaflets/find-leaflet.unit.test.ts`**

```ts
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { findLeaflet } from './find-leaflet.ts';

const root = path.resolve('/srv/leaflets');

test('gives the full path of a leaflet', () => {
  assert.equal(findLeaflet(root, 'opening-hours.pdf'), path.join(root, 'opening-hours.pdf'));
});

test('gives nothing for a name that leads out of the folder', () => {
  const names = [
    '../secret.pdf',
    'a/../../secret.pdf',
    '../leaflets-old/secret.pdf',
    path.resolve('/etc/passwd'),
  ];
  for (const name of names) {
    assert.equal(findLeaflet(root, name), undefined, name);
  }
});

test('gives nothing for the folder itself', () => {
  assert.equal(findLeaflet(root, ''), undefined);
  assert.equal(findLeaflet(root, '.'), undefined);
});
```

The README says tests stand beside the code in `*.unit.test.ts`. The `leaflets-old` case covers a sibling folder whose name starts the same way, which a plain prefix check would wrongly let through.

**Before you merge**
- **Tooling:** there is no `package.json` or `tsconfig.json` here, so I assumed Node's built-in test runner and `.ts` import endings. If your setup differs, adjust the imports.
- **Root path:** `root` must be absolute, with no trailing slash. Otherwise the function returns nothing for every name, just as it does for covers.
- **What it doesn't check:** it only looks at the path. It doesn't check that the leaflet exists, and it doesn't detect a symlink inside the folder that points elsewhere. That matters if untrusted people can put files there.

When you're less rushed, I'd rename `insideCovers` to something neutral like `insideFolder` and move it to a shared place. I left that out to keep this change small.
