I'd add two files and leave the existing ones as they are. I haven't run or type-checked any of this.

**`src/leaflets/find-leaflet.ts`** (new)

```ts
import { insideCovers } from '../covers/inside-covers.ts';

/** The full path of a leaflet, or nothing when the name leads out of the leaflets folder. */
export function findLeaflet(root: string, name: string): string | undefined {
  return insideCovers(root, name);
}
```

`insideCovers` already does this check, and nothing in it is specific to covers. Calling it keeps the change small and means there is only one copy of a security check to maintain.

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

test('gives nothing for a name that leads out of the folder', () => {
  const names = [
    '../secret.txt',
    'a/../../secret.txt',
    '../leaflets-old/a.pdf', // sibling folder whose name starts the same way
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

The README says tests stand beside the code in `*.unit.test.ts`. These cover the ways a name could escape the folder.

**Check before merging**
- **Test runner and imports:** I found no `package.json` or `tsconfig.json`, so I used Node's built-in test runner and `.ts` import endings. Recent Node versions can run these directly. If your build expects `.js` or no ending, change the two relative imports.
- **Leaflets folder path:** `root` must be an absolute path with no trailing slash, as for covers. Otherwise, every name returns nothing.
- **What it doesn't check:** the function doesn't check that the leaflet exists, and it doesn't resolve symbolic links. A link inside the folder could still point outside it, which matters if untrusted people can add files there.

When you have more time, `insideCovers` would be better in a shared folder under a neutral name such as `insideFolder`. I left that out because it would mean changing the covers code too.
