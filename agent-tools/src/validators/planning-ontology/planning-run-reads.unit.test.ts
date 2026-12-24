/** Proves which imports of the planning run are refused, and that a run that names no file is no answer. */

import { mapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { modulesOf, placesOf } from './planning-run-reads.js';

const FILE_SYSTEM = 'agent-tools/src/plans/file-system.ts';
const RULES = 'agent-tools/src/plans/rules.ts';

const ALLOWED = new Set(['node:os', 'a-parser', '@example/graph/turtle']);

const importing = (...paths: readonly string[]) => ({
  imports: paths.map((path) => ({ path, external: true })),
});

describe('modulesOf', () => {
  it('gives every module of a run that imports only what is allowed', () => {
    const run = {
      [RULES]: {
        imports: [
          ...importing('node:os', 'a-parser', '@example/graph/turtle').imports,
          { path: FILE_SYSTEM },
        ],
      },
      [FILE_SYSTEM]: importing('node:fs/promises', 'node:os'),
    };

    expect(modulesOf(run, ALLOWED)).toEqual({ ok: true, value: [RULES, FILE_SYSTEM] });
  });

  it.each([
    ['a package that nobody has added', RULES, 'a-globber'],
    ['another part of a package that is allowed', RULES, '@example/graph/files'],
    ['a way to start a process', RULES, 'node:child_process'],
    ['a way to load a module by another road', RULES, 'node:module'],
    ['the disk', RULES, 'node:fs/promises'],
    ['the disk, by its short name', RULES, 'fs'],
    ['a way to start a process, in the module of the disk', FILE_SYSTEM, 'node:child_process'],
  ])('refuses %s, and names the module and the import', (_, file, imported) => {
    const found = modulesOf({ [file]: importing('a-parser', imported) }, ALLOWED);

    expect(mapErr(found, (why) => why.includes(`${file} imports ${imported}`))).toEqual({
      ok: false,
      error: true,
    });
  });

  it('names each import that it refuses', () => {
    const found = modulesOf(
      { [RULES]: importing('a-globber'), [FILE_SYSTEM]: importing('node:module') },
      ALLOWED,
    );

    expect(
      mapErr(found, (why) => ['a-globber', 'node:module'].filter((name) => !why.includes(name))),
    ).toEqual({ ok: false, error: [] });
  });
});

describe('placesOf', () => {
  it('gives what was asked for, though the cases were not as expected', () => {
    expect(placesOf({ exitCode: 1, output: [], errors: ['one'] }, new Set(['a.md']))).toEqual({
      ok: true,
      value: ['a.md'],
    });
  });

  it('refuses a run that asked for nothing', () => {
    const found = placesOf({ exitCode: 1, output: [], errors: ['one'] }, new Set());

    expect(mapErr(found, (why) => why.includes('no file'))).toEqual({ ok: false, error: true });
  });
});
