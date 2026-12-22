import { describe, expect, it } from 'vitest';

import { mayRun } from './may-run.js';
import { reportEnvExamples, type Checkout } from './report-env-examples.js';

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
LOG_LEVEL=info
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

const TREE = [
  '100644 blob 1111111\tapp/.env.example',
  '100644 blob 2222222\tapp/package.json',
  '100644 blob 3333333\tpackage.json',
].join('\0');

/** A checkout whose one real file is `app/.env.local`. */
function checkout(real: string, changes: Partial<Checkout> = {}): Checkout {
  return {
    tree: TREE,
    sources: '',
    committed: () => EXAMPLE,
    real: (path) => (path === 'app/.env.local' ? real : undefined),
    ...changes,
  };
}

function shown(of: Checkout): string {
  return reportEnvExamples(of).lines.join('\n');
}

describe('reportEnvExamples', () => {
  it('says what the real file lacks, moves, comments out or adds, and shows no secret', () => {
    const report = reportEnvExamples(checkout(REAL, { sources: 'Set `REDIS_URL` to the cache.' }));

    expect(report.complete).toBe(true);
    expect(report.lines.join('\n')).toBe(`app/.env.local against app/.env.example
  The real file lacks:
    PORT (commented out in the example, under "Search")
  The example does not name:
    a name the repository does not know, line 12
    REDIS_URL, line 17
    a name the repository does not know, line 18
    a name the repository does not know, line 19
    a name the repository does not know, line 21
  Set in the example, commented out in the real file:
    ELASTICSEARCH_URL
  In another order in the real file:
    LOG_LEVEL
    ELASTICSEARCH_API_KEY
  Not a name, a comment or a blank in the real file:
    line 20`);
  });

  it('names the section of the example when the real file has a variable elsewhere', () => {
    const real = `OAK_API_KEY=SEKRET\n${EXAMPLE.replace('OAK_API_KEY=your_key_here', '')}`;

    expect(shown(checkout(real))).toBe(
      'app/.env.local against app/.env.example\n' +
        '  Under another section in the real file:\n' +
        '    OAK_API_KEY (the example has it under "Oak API")',
    );
  });

  it('finds no difference when only values and comments differ', () => {
    const real = EXAMPLE.replaceAll('your_key_here', 'SEKRET').replace('public form', 'SEKRET');

    expect(shown(checkout(real))).toBe('app/.env.local against app/.env.example\n  No difference.');
  });

  it.each(['process.env.CACHE_URL', "'CACHE_URL'", 'CACHE_URL: z.string()', 'CACHE_URL=x'])(
    'shows a name the sources hold as a variable: %s',
    (sources) => {
      expect(shown(checkout('CACHE_URL=SEKRET', { sources }))).toContain('    CACHE_URL, line 1');
    },
  );

  it.each(['the hunter2 word', 'hunter2: a word', 'CACHE_URL in prose', 'OLD_CACHE_URL=x'])(
    'does not show a word the sources hold in any other way: %s',
    (sources) => {
      const text = shown(checkout('hunter2=\nCACHE_URL=x', { sources }));

      expect(text).toContain('a name the repository does not know, line 1');
      expect(text).toContain('a name the repository does not know, line 2');
      expect(text).not.toMatch(/hunter2|CACHE_URL/);
    },
  );

  it.each(['\n', '\r\n', '\r'])('ends a line at %j', (end) => {
    const real = ['# note', 'SEKRET loose', 'LOG_LEVEL=info'].join(end);

    expect(shown(checkout(real))).toContain(
      'Not a name, a comment or a blank in the real file:\n    line 2',
    );
  });

  it('reads nothing after a quote that never closes', () => {
    const text = shown(checkout('LOG_LEVEL="SEKRET\nSEKRETx=1\n# SEKRET\n'));

    expect(text).toContain('read no further than a quote that never closes:\n    line 1');
    expect(text).not.toContain('SEKRET');
  });

  it('does not read an example that is a link, and takes no name from it', () => {
    const tree = TREE.replace('100644 blob 1111111', '120000 blob 1111111');
    const report = reportEnvExamples(checkout('', { tree, real: () => 'LOG_LEVEL=SEKRET' }));

    expect(report.complete).toBe(false);
    expect(report.lines).toContain('app/.env.example: a link, so it was not read');
    expect(report.lines).toContain('    a name the repository does not know, line 1');
    expect(report.lines.join('\n')).not.toContain('LOG_LEVEL');
  });

  it('takes a real file for one with no example when no example is committed', () => {
    const tree = TREE.replace('app/.env.example', 'app/index.ts');

    expect(shown(checkout('LOG_LEVEL=SEKRET', { tree }))).toBe(
      'app/.env.local: no example beside it\n' +
        '  The example does not name:\n' +
        '    a name the repository does not know, line 1',
    );
  });

  it('says so when an example has no real file', () => {
    expect(shown(checkout('', { real: () => undefined }))).toBe(
      'app/.env.example: no real file beside it',
    );
  });

  it('names a file that could not be read, by its path in the checkout and nothing more', () => {
    const report = reportEnvExamples(
      checkout('', {
        real: () => {
          throw new Error('EACCES: /home/SEKRET/app/.env');
        },
      }),
    );

    expect(report.complete).toBe(false);
    expect(report.lines).toContain('app/.env: could not be read');
    expect(report.lines.join('\n')).not.toMatch(/SEKRET|EACCES/);
  });
});

describe('mayRun', () => {
  it('admits a person at a terminal and no one else', () => {
    expect(mayRun({ insideClaudeCode: false, atTerminal: true })).toBe(true);
    expect(mayRun({ insideClaudeCode: true, atTerminal: true })).toBe(false);
    expect(mayRun({ insideClaudeCode: false, atTerminal: false })).toBe(false);
  });
});
