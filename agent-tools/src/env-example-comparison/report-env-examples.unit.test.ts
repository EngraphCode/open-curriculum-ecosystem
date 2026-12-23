import { describe, expect, it } from 'vitest';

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

    expect(report.complete).toBe(false);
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

    expect(reportEnvExamples(checkout(real))).toStrictEqual({
      lines: ['app/.env.local against app/.env.example', '  No difference.'],
      complete: true,
    });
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

  it('is complete when every line was read, whatever the differences', () => {
    const report = reportEnvExamples(checkout('OTHER="SEKRET\nSEKRET" # SEKRET\nLOG_LEVEL=info\n'));

    expect(report.complete).toBe(true);
    expect(report.lines).toContain('  The real file lacks:');
  });

  it.each([
    ['a quote that never closes', 'LOG_LEVEL="SEKRET\nSEKRETx=1\n# SEKRET\n'],
    ['a quote that only the next quoted value closes', 'LOG_LEVEL="SEKRET\nA=1\nB="SEKRET"\n'],
  ])('is not complete, and reads no further, at %s', (_, real) => {
    const report = reportEnvExamples(checkout(real));
    const text = report.lines.join('\n');

    expect(report.complete).toBe(false);
    expect(text).toMatch(/The real file was read no further than .*:\n {4}line 1$/);
    expect(text).not.toContain('SEKRET');
  });

  it.each([
    [
      'a quote that never closes',
      'LAST="SEKRET\nSEKRETx=1',
      /read no further than .*:\n {4}line 14$/,
    ],
    ['a line that is no name', 'SEKRET loose', /Not a name, .* in the example:\n {4}line 14$/],
  ])('does not call a file equal to an example with %s', (_, tail, fault) => {
    const example = `${EXAMPLE}${tail}`;
    const real = example.includes('LAST') ? `${EXAMPLE}LAST=1` : EXAMPLE;
    const report = reportEnvExamples(checkout(real, { committed: () => example }));
    const text = report.lines.join('\n');

    expect(report.complete).toBe(false);
    expect(text).toMatch(fault);
    expect(text).not.toMatch(/No difference|SEKRET/);
  });

  it('is not complete when an example with no real file was read in part', () => {
    const report = reportEnvExamples(
      checkout('', { committed: () => 'LOG_LEVEL="SEKRET', real: () => undefined }),
    );

    expect(report.complete).toBe(false);
    expect(report.lines.join('\n')).toMatch(
      /The example was read no further than .*:\n {4}line 1$/,
    );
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
          throw new Error('EACCES: /SEKRET/app/.env');
        },
      }),
    );

    expect(report.complete).toBe(false);
    expect(report.lines).toContain('app/.env: could not be read');
    expect(report.lines.join('\n')).not.toMatch(/SEKRET|EACCES/);
  });
});
