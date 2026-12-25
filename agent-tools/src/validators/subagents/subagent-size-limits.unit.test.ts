import { describe, expect, it } from 'vitest';

import { measureSubagentText } from './subagent-size-limits.js';

const DEFINITION = '.agent/sub-agents/templates/planner.md';
const PERSPECTIVE = '.agent/sub-agents/components/perspectives/goal.md';
const COMPONENT = '.agent/sub-agents/components/behaviours/read-first.md';

const characters = (count: number): string => 'a'.repeat(count);

describe('measureSubagentText', () => {
  it.each([
    { kind: 'a perspective', path: PERSPECTIVE, limit: 4000 },
    { kind: 'another component', path: COMPONENT, limit: 1000 },
  ])('accepts $kind at its limit', ({ path, limit }) => {
    expect(measureSubagentText(path, characters(limit))).toStrictEqual({ size: limit, limit });
  });

  it.each([
    { kind: 'a perspective', path: PERSPECTIVE, limit: 4000 },
    { kind: 'another component', path: COMPONENT, limit: 1000 },
  ])(
    'refuses $kind a character over its limit, naming the file, its size and the limit',
    ({ path, limit }) => {
      const refusal = measureSubagentText(path, characters(limit + 1))?.refusal;

      expect(refusal).toContain(path);
      expect(refusal).toContain(String(limit + 1));
      expect(refusal).toContain(String(limit));
    },
  );

  it('gives the size and the limit of a definition over its limit, and no refusal', () => {
    expect(measureSubagentText(DEFINITION, characters(16_001))).toStrictEqual({
      size: 16_001,
      limit: 16_000,
    });
  });

  it.each([
    ['', 'body'],
    [', with the empty line after it', '\nbody'],
  ])('leaves the front matter out of the size%s', (_what, after) => {
    const text = `---\ndescription: ${characters(1000)}\n---\n${after}`;

    expect(measureSubagentText(COMPONENT, text)).toStrictEqual({ size: 4, limit: 1000 });
  });

  it('counts marker lines and the text copied between them', () => {
    const text = '<!-- component: a/b -->\n\ncopied\n\n<!-- /component -->\n';

    expect(measureSubagentText(DEFINITION, text)?.size).toBe(text.length);
  });

  it('does not measure a README that lists components', () => {
    expect(
      measureSubagentText('.agent/sub-agents/components/perspectives/README.md', characters(4001)),
    ).toBeUndefined();
  });
});
