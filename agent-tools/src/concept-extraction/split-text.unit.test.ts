import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { splitText, type Section } from './split-text.js';

const numbered = (count: number): string =>
  Array.from(
    { length: count },
    (_, i) => `line ${String(i + 1).padStart(4, '0')}${' word'.repeat(18)}\n`,
  ).join('');

const linesOf = (section: Section): number[] =>
  section.ranges.flatMap(({ first, last }) =>
    Array.from({ length: last - first + 1 }, (_, i) => first + i),
  );

const split = (text: string, size: number): readonly Section[] =>
  unwrapOrThrow(splitText(text, size));

describe('splitText', () => {
  it('keeps a text at the section size whole, as one section', () => {
    const text = numbered(10);
    const sections = split(text, text.length);
    expect(sections).toHaveLength(1);
    expect(sections.flatMap(linesOf)).toStrictEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('cuts a longer text into the fewest equal sections, and as many again half a width on', () => {
    const sections = split(numbered(12), 490);
    expect(sections.map((s) => [s.set, linesOf(s)])).toStrictEqual([
      [1, [1, 2, 3, 4]],
      [1, [5, 6, 7, 8]],
      [1, [9, 10, 11, 12]],
      [2, [3, 4, 5, 6]],
      [2, [7, 8, 9, 10]],
      [2, [11, 12, 1, 2]],
    ]);
  });

  it.each([
    [12, 400],
    [101, 900],
    [57, 2000],
    [999, 12_340],
  ])('puts every one of %i lines in each set once, within the size', (count, size) => {
    const sections = split(numbered(count), size);
    const all = Array.from({ length: count }, (_, i) => i + 1);
    for (const set of [1, 2]) {
      const seen = sections.filter((s) => s.set === set).flatMap(linesOf);
      expect(seen.toSorted((a, b) => a - b)).toStrictEqual(all);
    }
    expect(Math.max(...sections.map((s) => s.text.length))).toBeLessThanOrEqual(size);
  });

  it('marks the join where the last section goes on from the beginning', () => {
    const last = split(numbered(12), 490).at(-1);
    expect(last?.text).toMatch(
      /line 0012[ word]+\n+=== .*END.*BEGINNING.*do not run on.* ===\n+line 0001/s,
    );
  });

  it('leaves front matter out and keeps the line numbers of the file', () => {
    const [only] = split('---\nname: x\n---\n\nText.\n', 100);
    expect(only?.text).not.toContain('name: x');
    expect(only?.ranges).toStrictEqual([{ first: 4, last: 5 }]);
  });

  it('names the headings that a section stands under, and no comment in a code block', () => {
    const text = `# Top\n\n## Old\n\n## Part\n\`\`\`sh\n# no heading\n\`\`\`\n${numbered(20)}`;
    const second = split(text, 1300)[1];
    expect(second?.headings).toStrictEqual(['# Top', '## Part']);
  });

  it('gives the line above a list that a section begins inside', () => {
    const items = Array.from({ length: 60 }, (_, i) => `- item ${i + 10}\n`).join('');
    const second = split(`Never do these\nwhen you are alone:\n\n${items}`, 400)[1];
    expect(second?.leadIn).toBe('Never do these when you are alone:');
  });

  it('keeps text between two rules at the top that is no front matter', () => {
    const [only] = split('---\n\nA word: first.\n\n---\n\nText.\n', 100);
    expect(only?.text).toContain('A word: first.');
  });

  it('takes a comment between fences of another length for no heading', () => {
    const text = `# Top\n\n\`\`\`\`md\n\`\`\`sh\n# no heading\n\`\`\`\n\`\`\`\`\n${numbered(20)}`;
    expect(split(text, 1300)[1]?.headings).toStrictEqual(['# Top']);
  });

  it('refuses a text whose one line is longer than a section, and names a size that would do', () => {
    const text = `${'x'.repeat(500)}\nshort\n`;
    const refused = splitText(text, 200);
    const message = refused.ok ? '' : refused.error.message;
    expect(message).toContain('line 1 has 501 characters');
    const size = Number(/--size (\d+)/.exec(message)?.[1]);
    expect(splitText(text, size).ok).toBe(true);
  });

  it('refuses a section size that is no positive whole number', () => {
    expect(splitText('text\n', 0).ok).toBe(false);
  });
});
