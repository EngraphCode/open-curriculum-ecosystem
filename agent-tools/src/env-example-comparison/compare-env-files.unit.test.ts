import { describe, expect, it } from 'vitest';

import { compareEnvFiles } from './compare-env-files.js';
import { mayRun } from './may-run.js';
import { publishedWords } from './published-words.js';

const EXAMPLE = `# ====
# Oak API
# ====
# Request a key from the public form.
OAK_API_KEY=your_key_here

# ====
# Search
# ====
ELASTICSEARCH_URL=https://example.invalid
ELASTICSEARCH_API_KEY=your_key_here
# Level: info or debug
LOG_LEVEL=info
# SENTRY_DSN=https://example.invalid
# PORT=3333
`;

/** Every made-up secret holds SEKRET, so one search finds any that is shown. */
const REAL = `# ====
# Oak API
# ====
export OAK_API_KEY=SEKRET-export#with=both # SEKRET inline comment
# ====
# Search
# ====
LOG_LEVEL="info" # "SEKRET
ELASTICSEARCH_API_KEY='SEKRET#one=two'
# ELASTICSEARCH_URL=https://user:SEKRET@host.invalid/?a=b
# Ask for the key SEKRET99aa== or mail SEKRET@school.invalid about it
# note: (SEKRETbracketed), "SEKRETquoted".
# $%^&*!~
SENTRY_DSN="-----BEGIN KEY-----
SEKRETaaa=
PORT=SEKRETinside
SEKRET\\" still inside
-----END KEY-----"
REDIS_URL=SEKRET
PRIVATE_SEKRET_NAME=1
SEKRETbase64tail==
SEKRET loose text
WEBHOOK_SEKRET: SEKRETcolon
`;

const published = publishedWords(`${EXAMPLE} Ask for the key or mail about it. note: REDIS_URL`);

function compare(real: string, withComments = false): string {
  return compareEnvFiles({ example: EXAMPLE, real }, { published, withComments }).join('\n');
}

describe('compareEnvFiles', () => {
  it('says what the real file lacks, moves, comments out or adds, and shows no secret', () => {
    expect(compare(REAL)).toBe(`  The real file lacks:
    PORT (commented out in the example, under "Search")
  The example does not name:
    REDIS_URL, line 19
    a name that no tracked file holds, line 20
    a name that no tracked file holds, line 21
    a name that no tracked file holds, line 23
  Set in the example, commented out in the real file:
    ELASTICSEARCH_URL
  In another order in the real file:
    LOG_LEVEL
    ELASTICSEARCH_API_KEY
  Not a name, a comment or a blank in the real file:
    line 22`);
  });

  it('adds the comments when asked, with every unpublished word masked', () => {
    const shown = compare(REAL, true);

    expect(shown).toContain('line 11: Ask for the key [masked] or mail [masked] about it');
    expect(shown).toContain('line 12: note: [masked] [masked]');
    expect(shown).toContain('line 13: [masked]');
    expect(shown).toContain('Request a key from the public form.');
    expect(shown).not.toMatch(/SEKRET|school|host\.invalid|\$%/);
  });

  it('names the section of the example when the real file has a variable elsewhere', () => {
    expect(compare(`OAK_API_KEY=SEKRET\n${EXAMPLE.replace('OAK_API_KEY=your_key_here', '')}`)).toBe(
      '  Under another section in the real file:\n' +
        '    OAK_API_KEY (the example has it under "Oak API")',
    );
  });

  it('reads nothing after a quote that never closes', () => {
    const shown = compare('LOG_LEVEL="SEKRET\nSEKRETx=1\n# SEKRET\n', true);

    expect(shown).toContain('read no further than a quote that never closes:\n    line 1');
    expect(shown).not.toContain('SEKRET');
  });

  it('finds no difference when only the values differ', () => {
    expect(compare(EXAMPLE.replaceAll('your_key_here', 'SEKRET'), true)).toBe('  No difference.');
  });
});

describe('mayRun', () => {
  it('admits a person at a terminal and no one else', () => {
    expect(mayRun({ insideClaudeCode: false, atTerminal: true })).toBe(true);
    expect(mayRun({ insideClaudeCode: true, atTerminal: true })).toBe(false);
    expect(mayRun({ insideClaudeCode: false, atTerminal: false })).toBe(false);
  });
});
