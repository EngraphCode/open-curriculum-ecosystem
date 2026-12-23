/**
 * Proves the source: the surface reader and the citation check together report
 * a wrong path in a sub-agent template. The tree is in memory, so a green run
 * says nothing about the real templates; the validator itself reads those.
 */
import { describe, expect, it } from 'vitest';

import type { AuthoredSurfaceFs } from '../../core/authored-surfaces.js';

import { readDoctrineSurfaces } from './read-doctrine-surfaces.js';
import { findMissingPathCitations } from './validate-cited-paths-helpers.js';

const TEMPLATES = '.agent/sub-agents/templates';
const TEMPLATE = `${TEMPLATES}/some-expert.md`;

const directory = (name: string) => ({ name, isDirectory: () => true, isFile: () => false });
const file = (name: string) => ({ name, isDirectory: () => false, isFile: () => true });

const listings = new Map([
  ['/repo/.agent/sub-agents', [directory('templates')]],
  [`/repo/${TEMPLATES}`, [file('some-expert.md')]],
]);
const contents = new Map([
  [`/repo/${TEMPLATE}`, `Read \`${TEMPLATE}\`.\nThen read \`docs/moved-away.md\`.`],
]);

const inMemoryFs: AuthoredSurfaceFs = {
  readdir: async (absoluteDir) => listings.get(absoluteDir) ?? [],
  readFile: async (absolutePath) => contents.get(absolutePath) ?? '',
};

describe('path citations in a sub-agent template', () => {
  it('reports the path that leads nowhere, at its line, and not the one that resolves', async () => {
    const tracked = new Set([TEMPLATES, TEMPLATE]);

    const files = await readDoctrineSurfaces('/repo', tracked, inMemoryFs);
    const findings = findMissingPathCitations(files, (target) => tracked.has(target));

    expect(findings).toStrictEqual([
      { path: TEMPLATE, line: 2, match: 'docs/moved-away.md', target: 'docs/moved-away.md' },
    ]);
  });
});
