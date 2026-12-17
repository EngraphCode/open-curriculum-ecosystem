import { describe, expect, it } from 'vitest';

import { isMarkdownOnlyChange, parseChangedPaths } from './ci-markdown-only.js';

describe('isMarkdownOnlyChange', () => {
  it('is true when every changed path is a Markdown file under .agent or the root docs folder', () => {
    expect(
      isMarkdownOnlyChange([
        '.agent/memory/active/field-notes.md',
        'docs/governance/development-practice.md',
        '.agent/plans/delivery/reunify-oce-forks.plan.md',
      ]),
    ).toBe(true);
  });

  it('is true for Markdown at the root and in any folder', () => {
    expect(isMarkdownOnlyChange(['README.md'])).toBe(true);
    expect(isMarkdownOnlyChange(['linkedin/post.md'])).toBe(true);
    expect(isMarkdownOnlyChange(['.claude/rules/read-agent-md.md'])).toBe(true);
    expect(isMarkdownOnlyChange(['docs/a.md', 'apps/oak-search-cli/README.md'])).toBe(true);
    expect(isMarkdownOnlyChange(['packages/sdks/oak-curriculum-sdk/docs/api/index.md'])).toBe(true);
    expect(isMarkdownOnlyChange(['apps/site/.agent/notes.md'])).toBe(true);
    expect(isMarkdownOnlyChange(['docs.md', '.agent.md', 'docs-archive/a.md'])).toBe(true);
  });

  it('is false for an empty change: absence of evidence is not a Markdown-only change', () => {
    expect(isMarkdownOnlyChange([])).toBe(false);
  });

  it('is false when any one path is not Markdown', () => {
    expect(isMarkdownOnlyChange(['docs/a.md', 'docs/diagram.svg'])).toBe(false);
    expect(isMarkdownOnlyChange(['.agent/state/registry.json'])).toBe(false);
    expect(isMarkdownOnlyChange(['README.md', 'package.json'])).toBe(false);
    expect(isMarkdownOnlyChange(['.github/workflows/ci.yml', 'docs/a.md'])).toBe(false);
  });

  it('is false for a path with an empty, current or parent segment', () => {
    expect(isMarkdownOnlyChange(['docs/../apps/site/page.md'])).toBe(false);
    expect(isMarkdownOnlyChange(['docs//a.md'])).toBe(false);
    expect(isMarkdownOnlyChange(['docs/./a.md'])).toBe(false);
    expect(isMarkdownOnlyChange(['/README.md'])).toBe(false);
  });

  it('matches the suffix exactly, so a longer extension is not Markdown', () => {
    expect(isMarkdownOnlyChange(['docs/a.mdx'])).toBe(false);
    expect(isMarkdownOnlyChange(['docs/a.md.ts'])).toBe(false);
    expect(isMarkdownOnlyChange(['docs/A.MD'])).toBe(false);
  });

  it('is false for a file named only by the suffix', () => {
    expect(isMarkdownOnlyChange(['.md'])).toBe(false);
    expect(isMarkdownOnlyChange(['docs/.md'])).toBe(false);
  });
});

describe('parseChangedPaths', () => {
  it('splits a NUL-separated list and drops the empty tail', () => {
    expect(parseChangedPaths('docs/a.md\0.agent/b.md\0')).toEqual(['docs/a.md', '.agent/b.md']);
  });

  it('keeps a path that contains a line break as one path', () => {
    expect(parseChangedPaths('docs/a\nb.md\0')).toEqual(['docs/a\nb.md']);
  });

  it('reads empty input as no paths', () => {
    expect(parseChangedPaths('')).toEqual([]);
  });
});
