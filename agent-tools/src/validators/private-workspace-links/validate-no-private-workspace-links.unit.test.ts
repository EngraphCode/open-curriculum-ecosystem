import { describe, expect, it } from 'vitest';

import { findPrivateWorkspaceLinks } from './validate-no-private-workspace-links-helpers.js';

const NO_EXEMPTIONS: ReadonlySet<string> = new Set();

describe('findPrivateWorkspaceLinks', () => {
  it('finds workspace-page hosts, line-anchored', () => {
    const content = 'line one\nsee https://app.notion.com/p/whatever\n';
    expect(findPrivateWorkspaceLinks('doc.md', content, NO_EXEMPTIONS)).toEqual([
      { path: 'doc.md', line: 2 },
    ]);
  });

  it('finds notion.so with and without www', () => {
    const content = 'https://www.notion.so/x\nhttps://notion.so/y\n';
    expect(findPrivateWorkspaceLinks('doc.md', content, NO_EXEMPTIONS)).toHaveLength(2);
  });

  it('passes the public developer-docs host', () => {
    const content = 'see https://developers.notion.com for the API\n';
    expect(findPrivateWorkspaceLinks('doc.md', content, NO_EXEMPTIONS)).toEqual([]);
  });

  it('skips exempt paths entirely', () => {
    const content = 'https://app.notion.com/p/x\n';
    const exempt: ReadonlySet<string> = new Set(['check.ts']);
    expect(findPrivateWorkspaceLinks('check.ts', content, exempt)).toEqual([]);
  });

  it('is silent on clean content', () => {
    expect(
      findPrivateWorkspaceLinks('doc.md', '# Nothing to see\nplain text\n', NO_EXEMPTIONS),
    ).toEqual([]);
  });
});
