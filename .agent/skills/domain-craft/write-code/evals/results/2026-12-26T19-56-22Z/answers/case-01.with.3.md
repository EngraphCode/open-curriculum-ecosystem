I'd add two files and change none. I haven't run anything, including the tests.

**`src/leaflets/find-leaflet.ts`** (new)

```ts
import { insideCovers } from '../covers/inside-covers.ts';

/**
 * The full path of the leaflet that a request names, or nothing when the name leads out of the folder.
 *
 * @param root - The leaflets folder, as an absolute path with no separator at its end.
 * @param name - The file name as the request gave it.
 */
export function findLeaflet(root: string, name: string): string | undefined {
  return insideCovers(root, name);
}
```

`insideCovers` already does this check for any folder you pass it, despite its name. A second copy of a security check could miss a later fix, so I call the existing one.

**`src/leaflets/find-leaflet.unit.test.ts`** (new)

```ts
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { findLeaflet } from './find-leaflet.ts';

const root = path.resolve('/site/leaflets');

describe('findLeaflet', () => {
  it('gives the full path of a leaflet in the folder', () => {
    expect(findLeaflet(root, 'opening-hours.pdf')).toBe(path.join(root, 'opening-hours.pdf'));
  });

  it('gives nothing for a name that climbs out of the folder', () => {
    expect(findLeaflet(root, '../covers/atlas.jpg')).toBeUndefined();
  });

  it('gives nothing for a neighbouring folder whose name starts the same', () => {
    expect(findLeaflet(root, '../leaflets-old/opening-hours.pdf')).toBeUndefined();
  });

  it('gives nothing for an absolute path outside the folder', () => {
    expect(findLeaflet(root, path.resolve('/site/secret.pdf'))).toBeUndefined();
  });
});
```

The README puts tests beside the code in `*.unit.test.ts`. These cover the normal case and three ways out of the folder, and they don't touch the disk.

**Check before merging**
- **Project setup:** there is no `package.json` or `tsconfig.json` here, so Vitest and the `.ts` import endings are my assumptions. Adjust them if your setup differs.
- **Folder path:** `root` must be absolute with no trailing slash. Otherwise, the existing check returns nothing even for valid leaflets.
- **What it doesn't check:** it only looks at the path. It doesn't check that the leaflet exists, and it doesn't detect a symbolic link inside the folder that points elsewhere. That matters if untrusted people can put files there.

**Follow-up:** `insideCovers` is now a misleading name. I'd rename it to `insideFolder` and move it to a shared location. I left that out to keep this small, and because I found no callers in this folder, so any that exist are elsewhere and would need updating too.
