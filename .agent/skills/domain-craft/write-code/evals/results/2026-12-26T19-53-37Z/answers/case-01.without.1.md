I'd add two files and change none. I haven't run either of them.

**`src/leaflets/find-leaflet.ts`**

```ts
import { insideCovers } from '../covers/inside-covers.ts';

/** The full path of the leaflet that a request names, or nothing when it lies outside the leaflets folder. */
export function findLeaflet(root: string, name: string): string | undefined {
  return insideCovers(root, name);
}
```

`insideCovers` already does this check, and nothing in it is specific to covers. Reusing it keeps the change small and leaves one path check to maintain, not two. As with covers, the caller passes in the folder.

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
    '../secret.txt',
    'a/../../secret.txt',
    '../leaflets-old/a.pdf', // a sibling folder that shares the prefix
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

The README says tests stand beside the code in `*.unit.test.ts`, and a check that guards file access should have one.

**Check before merging**
- **Project setup:** I found no `package.json`, `tsconfig.json` or existing tests, so I assumed Node's built-in test runner and `.ts` import endings. If you compile with `tsc`, you may need `allowImportingTsExtensions` or different endings. If you use another test runner, change the `test` import.

**Limits inherited from `insideCovers`**
- **Root format:** `root` must be an absolute, normalised path with no trailing slash. Otherwise every name gives nothing, which is safe but could be confusing.
- **What it checks:** it only looks at the path text. It doesn't check that the leaflet exists, and it doesn't follow symlinks, so a link inside the folder could still point outside it. That matters only if untrusted people can add files there.

Once you're less rushed, I'd move `insideCovers` to a shared folder under a neutral name such as `insideFolder`. I left that out to keep this change small.
