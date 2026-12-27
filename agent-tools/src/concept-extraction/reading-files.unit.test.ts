import { describe, expect, it } from 'vitest';

import { findingLine, findingsInPlace, intoFiles, type NamedFinding } from './reading-files.js';

const finding: NamedFinding = {
  id: 'D0001',
  text: 'floors',
  kind: 'duty',
  finding: 'Sweep the floor.',
  limit: 'none stated',
  leadIn: 'none',
  quotes: ['Sweep it.'],
  seenBy: ['s001'],
  couldSee: 2,
  quotation: 'found',
  differs: [],
  leftOut: [],
  firstLine: 4,
  lastLine: 4,
  alsoSaid: [],
  mayMatch: [],
};

const text = '# Floors\n\nThis is about the floor.\nSweep it.\n\nThe end.\n';

describe('findingsInPlace', () => {
  it('shows the paragraph and the heading round the words quoted', () => {
    const [block] = findingsInPlace('floors', text, [finding]);
    expect(block).toContain('Under: # Floors\n> This is about the floor.\n> Sweep it.\nFindings:');
    expect(block).not.toContain('The end.');
  });

  it('shows a paragraph once for all the findings from it', () => {
    const blocks = findingsInPlace('floors', text, [finding, { ...finding, id: 'F0001' }]);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatch(/D0001.*\nF0001/);
  });

  it('keeps a finding whose words are not in the text', () => {
    const lost = { ...finding, quotation: 'missing' as const, firstLine: null, lastLine: null };
    expect(findingsInPlace('floors', text, [lost]).join('\n')).toContain('D0001');
  });
});

describe('a finding whose quotations stand far apart', () => {
  it('is shown at the first of them, and does not swallow all that lies between', () => {
    const long = `First.\n\n${'Between.\n\n'.repeat(60)}Last.\n`;
    const [block] = findingsInPlace('floors', long, [{ ...finding, firstLine: 1, lastLine: 123 }]);
    expect(block).toContain('> First.');
    expect(block).not.toContain('> Between.');
  });
});

describe('findingLine', () => {
  it('gives the other wording only where it differs', () => {
    const { finding: words, limit, leadIn, quotes } = finding;
    const same = { finding: words, limit, leadIn, quotes };
    expect(findingLine({ ...finding, alsoSaid: [same] })).not.toContain('also worded');
    expect(findingLine({ ...finding, alsoSaid: [{ ...same, limit: 'unless wet' }] })).toContain(
      'also worded: Sweep the floor. (limit: unless wet)',
    );
    const more = { ...same, appliesWhen: 'at night', changedLater: 'since May' };
    expect(findingLine({ ...finding, alsoSaid: [more] })).toMatch(
      /also worded: .*applies when: at night.*changed later: since May/,
    );
  });

  it('says how many of the sections that could see a finding saw it', () => {
    expect(findingLine(finding)).toContain('seen by 1 of 2');
  });
});

describe('intoFiles', () => {
  it('fills each file up to the size, and never cuts a block', () => {
    expect(intoFiles(['aaaa', 'bbbb', 'cccccccccccc'], 12)).toStrictEqual([
      'aaaa\n\nbbbb\n',
      'cccccccccccc\n',
    ]);
  });
});
