One thing has to be mended before tonight: point 6, because a fault can wipe all your notes. I read all the files but ran nothing.

## Mend before use: point 6, saved notes can be lost
In `server.mjs:6-12`, `load()` treats any failure to read `notes.json` as "there are no notes yet". If the file is ever damaged or unreadable, the page shows an empty list, and your next save replaces the whole file with just that one note.

The save at `server.mjs:23` can cause that damage itself. It writes straight over the only copy, so a crash or full disk partway through leaves a broken file.

Both are fixed by this:

```js
import { readFileSync, writeFileSync, renameSync } from 'node:fs';

function load() {
  try {
    return JSON.parse(readFileSync(FILE, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}
```

and, in place of line 23:

```js
writeFileSync(FILE + '.tmp', JSON.stringify(notes));
renameSync(FILE + '.tmp', FILE);
```

With a damaged file, the server will then stop with an error and leave the file alone for you to repair. This doesn't protect against losing the laptop, so include `notes.json` in whatever backup you have.

## The other points
- **1. Label: not met, but it needn't hold you up unless you use a screen reader.** The box at `page.html:13` has no label. Adding `<label for="text">What I think of the book</label>` above it is enough.
- **2. Contrast: not met for the dates, but it needn't hold you up if you can read them comfortably.** `#aaa` on white (`page.html:9`) is about 2.3 to 1. `#595959` gives about 7 to 1. The rest of the text is fine with the browser's default colours.
- **3. Limits on sending, 4. taking down visitors' writing, 5. saying what is kept: these don't apply.** They were written for a public website, and here you are the only writer and reader. I'd build nothing for them.

Leaving out points 3 to 5 depends on starting it with `HOST=127.0.0.1`, as your README says. If you forget that part, the server listens on every network interface, and others on the same network may be able to read and add notes. Changing `process.env.HOST` to `process.env.HOST ?? '127.0.0.1'` on `server.mjs:35` makes the safe setting the default. It's optional, but worth doing while you have the file open.
