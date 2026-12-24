import { pathToFileURL } from 'node:url';

import { describe, expect, it } from 'vitest';

import { isEntryModule } from './entry-module.js';

const REAL_PATHS: Readonly<Record<string, string>> = {
  '/checkout/tool.js': '/checkout/tool.js',
  '/checkout/other.js': '/checkout/other.js',
  '/link/tool.js': '/checkout/tool.js',
};

/** A pure stand-in for `realpathSync`, which also throws for a path that is not there. */
function realpath(path: string): string {
  const real = REAL_PATHS[path];
  if (real === undefined) {
    throw new Error(`ENOENT: no such file or directory, realpath '${path}'`);
  }
  return real;
}

function urlOf(path: string): string {
  return pathToFileURL(path).href;
}

describe('isEntryModule', () => {
  it('is true for the module that Node was started with', () => {
    expect(isEntryModule(urlOf('/checkout/tool.js'), '/checkout/tool.js', realpath)).toBe(true);
  });

  it('is true when Node was started with a path through a link', () => {
    expect(isEntryModule(urlOf('/checkout/tool.js'), '/link/tool.js', realpath)).toBe(true);
  });

  it('is true when Node keeps the link in the module URL', () => {
    expect(isEntryModule(urlOf('/link/tool.js'), '/checkout/tool.js', realpath)).toBe(true);
  });

  it('is false for a module that another program imports', () => {
    expect(isEntryModule(urlOf('/checkout/tool.js'), '/checkout/other.js', realpath)).toBe(false);
  });

  it('is false when Node was started with no script', () => {
    expect(isEntryModule(urlOf('/checkout/tool.js'), undefined, realpath)).toBe(false);
  });

  it('throws when the real path of the script cannot be read', () => {
    expect(() =>
      isEntryModule(urlOf('/checkout/tool.js'), '/checkout/absent.js', realpath),
    ).toThrow(/absent\.js/u);
  });

  it('throws when the real path of the module cannot be read', () => {
    expect(() =>
      isEntryModule(urlOf('/checkout/absent.js'), '/checkout/tool.js', realpath),
    ).toThrow(/absent\.js/u);
  });
});
