/** Proves, over invented tasks and files, which reads of a run its turbo inputs do not name. */

import { mapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { findUnnamedReads } from './task-inputs.js';

const task = { name: '@example/tools#check', packageFolder: 'tools' };

const trackedFiles = [
  'tools/src/run.ts',
  'tools/src/run.unit.test.ts',
  'tools/src/other/helper.ts',
  'data/cases/one.json',
  'data/cases/deep/two.json',
  'data/page.md',
];

function unnamed(inputs: readonly string[], reads: readonly string[]) {
  const turboJsonText = `{
    // turbo.json holds comments
    "tasks": { "${task.name}": { "inputs": ${JSON.stringify(inputs)} } },
  }`;
  return findUnnamedReads({ turboJsonText, task, reads, trackedFiles });
}

describe('findUnnamedReads', () => {
  it('finds nothing when each read is named, from the package or from the root', () => {
    expect(
      unnamed(['src/**/*.ts', '$TURBO_ROOT$/data/page.md'], ['tools/src/run.ts', 'data/page.md']),
    ).toEqual({ ok: true, value: [] });
  });

  it('names a file that is read and that no input names', () => {
    expect(unnamed(['src/*.ts'], ['tools/src/run.ts', 'tools/src/other/helper.ts'])).toEqual({
      ok: true,
      value: ['tools/src/other/helper.ts'],
    });
  });

  it('names a read that an input takes out, wherever that input stands', () => {
    expect(unnamed(['!src/other/**', 'src/**/*.ts'], ['tools/src/other/helper.ts'])).toEqual({
      ok: true,
      value: ['tools/src/other/helper.ts'],
    });
  });

  it('holds a folder that is listed to every tracked file under it', () => {
    expect(unnamed(['$TURBO_ROOT$/data/cases/*.json'], ['data/cases'])).toEqual({
      ok: true,
      value: ['data/cases/deep/two.json'],
    });
  });

  it('takes an input that names a folder for every file under it', () => {
    expect(unnamed(['src', '$TURBO_ROOT$/data/cases'], ['tools/src/run.ts', 'data/cases'])).toEqual(
      { ok: true, value: [] },
    );
  });

  it('names a file that is read before git tracks it', () => {
    expect(unnamed(['src/*.ts'], ['tools/src/new/part.ts'])).toEqual({
      ok: true,
      value: ['tools/src/new/part.ts'],
    });
  });

  it.each([
    ['a macro', '$TURBO_DEFAULT$'],
    ['a pattern outside the pinned subset', 'src/{a,b}.ts'],
    ['a path out of the repository', '../../outside.ts'],
  ])('refuses %s, by the entry', (_what, entry) => {
    const found = unnamed([entry], ['tools/src/run.ts']);

    expect(mapErr(found, (why) => why.includes(entry))).toEqual({ ok: false, error: true });
  });

  it('refuses a turbo.json that does not hold the task', () => {
    const found = findUnnamedReads({
      turboJsonText: '{"tasks": {}}',
      task,
      reads: [],
      trackedFiles,
    });

    expect(mapErr(found, (why) => why.includes(task.name))).toEqual({ ok: false, error: true });
  });

  it('refuses a turbo.json that is cut off', () => {
    const found = findUnnamedReads({ turboJsonText: '{"tasks": {', task, reads: [], trackedFiles });

    expect(found.ok).toBe(false);
  });
});
