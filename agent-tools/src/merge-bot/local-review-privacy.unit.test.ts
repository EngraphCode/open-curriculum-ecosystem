import { describe, expect, it } from 'vitest';

import type { ScopedContentBlockGroup } from '../hook-policy/types.js';
import { machineLocalFault, machineLocalPatternsOf } from './local-review-privacy.js';

/**
 * The one class of private content a program can see in a local review's
 * report: a machine-local path. Paths are built from segments, so no
 * machine-local path is written in this file.
 */

const PATTERNS = ['/Users/[A-Za-z0-9_-]+', '/home/[A-Za-z0-9_-]+'];
const HOME = ['', 'opt', 'someone'].join('/');
const ROOT = ['', 'srv', 'checkouts', 'repo'].join('/');
const PATHS = { home: HOME, checkoutRoot: ROOT, patterns: PATTERNS };

describe('machineLocalFault', () => {
  it.each([
    ["the checkout's absolute root", `See ${ROOT}/src/index.ts for the change.`],
    ['the home directory', `The notes are in ${HOME}/notes.md.`],
    ['a user-home or machine-temp path', `Read ${['', 'home', 'someone'].join('/')}/x.`],
    ['a user-home or machine-temp path', `Read ${['', 'Users', 'someone'].join('/')}/x.`],
  ])('names %s, and not the path', (kind, report) => {
    expect(machineLocalFault(report, PATHS)).toBe(kind);
  });

  it("names the checkout's root where the root lies under the home directory", () => {
    const under = { ...PATHS, checkoutRoot: `${HOME}/repo` };

    expect(machineLocalFault(`See ${HOME}/repo/a.ts.`, under)).toBe("the checkout's absolute root");
  });

  it('passes a report that names paths relative to the checkout', () => {
    expect(machineLocalFault('See src/index.ts and ~/notes.md.', PATHS)).toBeUndefined();
  });

  it.each([['/'], ['']])('reads a home of %j as no home, never as every path', (home) => {
    expect(
      machineLocalFault('See /etc/hosts.', { ...PATHS, home, checkoutRoot: home }),
    ).toBeUndefined();
  });
});

describe('machineLocalPatternsOf', () => {
  const block: ScopedContentBlockGroup = {
    concept: 'machine-local-path',
    kind: 'regex',
    patterns: PATTERNS,
    include_paths: [''],
    exclude_paths: [],
    citation: 'the policy',
    reappraisal: 'write it otherwise',
  };

  it('reads the patterns of the machine-local-path block', () => {
    expect(machineLocalPatternsOf([block])).toStrictEqual({ ok: true, value: PATTERNS });
  });

  it('fails where the policy holds no machine-local-path block', () => {
    const read = machineLocalPatternsOf([{ ...block, concept: 'another' }]);

    expect(read.ok).toBe(false);
  });
});
