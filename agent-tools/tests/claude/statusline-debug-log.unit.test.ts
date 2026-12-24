import path from 'node:path';

import {
  configWarningLine,
  debugLogLine,
  resolveDebugLogConfig,
} from '../../src/claude/statusline-debug-log';

// Resolved, not a literal: the resolver uses `path.resolve`, which carries the
// drive letter on Windows, so the project directory and the expected log path
// are built the same way.
const PROJECT_DIR = path.resolve(path.sep, 'repo');

describe('resolveDebugLogConfig', () => {
  it('resolves disabled when PRACTICE_STATUSLINE_LOG_FILE is unset', () => {
    expect(resolveDebugLogConfig({})).toEqual({ kind: 'disabled' });
  });

  it('resolves disabled for an empty or whitespace-only value', () => {
    expect(resolveDebugLogConfig({ PRACTICE_STATUSLINE_LOG_FILE: '' })).toEqual({
      kind: 'disabled',
    });
    expect(resolveDebugLogConfig({ PRACTICE_STATUSLINE_LOG_FILE: '   ' })).toEqual({
      kind: 'disabled',
    });
  });

  it('resolves enabled with the path when the value ends with .log', () => {
    expect(resolveDebugLogConfig({ PRACTICE_STATUSLINE_LOG_FILE: '/tmp/statusline.log' })).toEqual({
      kind: 'enabled',
      path: '/tmp/statusline.log',
    });
  });

  it('resolves a relative path against CLAUDE_PROJECT_DIR, never the working directory', () => {
    // The harness runs the statusline with the session's current directory as
    // cwd, which moves with the session; a cwd-relative log once landed inside
    // the skills tree and the adapter generator refused the directory.
    expect(
      resolveDebugLogConfig({
        PRACTICE_STATUSLINE_LOG_FILE: '.logs/statusline.log',
        CLAUDE_PROJECT_DIR: PROJECT_DIR,
      }),
    ).toEqual({ kind: 'enabled', path: path.join(PROJECT_DIR, '.logs', 'statusline.log') });
  });

  it('resolves invalid, with a renderable warning, for a relative path when CLAUDE_PROJECT_DIR is unset', () => {
    expect(resolveDebugLogConfig({ PRACTICE_STATUSLINE_LOG_FILE: '.logs/statusline.log' })).toEqual(
      {
        kind: 'invalid',
        warning:
          'PRACTICE_STATUSLINE_LOG_FILE is relative but CLAUDE_PROJECT_DIR is unset — name an absolute *.log path; logging disabled',
      },
    );
  });

  it('trims surrounding whitespace from the value — a padded shell export must not leak into the path', () => {
    // Untrimmed, '  /tmp/x.log' has dirname '  /tmp' and mkdir would create a
    // directory literally named with a leading space, relative to the cwd.
    expect(
      resolveDebugLogConfig({ PRACTICE_STATUSLINE_LOG_FILE: '  /tmp/statusline.log  ' }),
    ).toEqual({
      kind: 'enabled',
      path: '/tmp/statusline.log',
    });
  });

  it('resolves invalid, with a renderable warning, for a set value without the .log suffix', () => {
    // Set-but-wrong is a misconfiguration and must fail loud: silence here
    // would read as "the harness sent nothing" — a false diagnosis from the
    // diagnostic instrument itself.
    expect(resolveDebugLogConfig({ PRACTICE_STATUSLINE_LOG_FILE: '/tmp/notes.txt' })).toEqual({
      kind: 'invalid',
      warning: 'PRACTICE_STATUSLINE_LOG_FILE must name a *.log path — logging disabled',
    });
    expect(resolveDebugLogConfig({ PRACTICE_STATUSLINE_LOG_FILE: '/tmp/log' }).kind).toBe(
      'invalid',
    );
  });
});

describe('configWarningLine', () => {
  const ansi = { red: '<R>', bold: '<B>', reset: '<X>' };

  it('renders a warning as one loud line', () => {
    const line = configWarningLine('SETTING is wrong', ansi);
    expect(line).toContain('SETTING is wrong');
    expect(line.startsWith('<R><B>')).toBe(true);
    expect(line.endsWith('<X>\n')).toBe(true);
  });

  it('renders nothing when there is no warning', () => {
    expect(configWarningLine(undefined, ansi)).toBe('');
  });
});

describe('debugLogLine', () => {
  const now = '2026-08-07T15:00:00.000Z';

  it('is one line: the timestamp, a space, the payload, a newline', () => {
    expect(debugLogLine('{"a":1}', now)).toBe(`${now} {"a":1}\n`);
  });

  it('collapses line breaks so one invocation is one greppable line', () => {
    expect(debugLogLine('{\n"a": 1\n}', now)).toBe(`${now} { "a": 1 }\n`);
  });

  it('trims the trailing newline the harness sends, keeping the entry one line', () => {
    expect(debugLogLine('{"a":1}\n', now)).toBe(`${now} {"a":1}\n`);
  });

  it('preserves internal whitespace — the logged payload stays faithful to what arrived', () => {
    expect(debugLogLine('{"cwd":"/a  b/c"}', now)).toBe(`${now} {"cwd":"/a  b/c"}\n`);
  });

  it('preserves leading and trailing non-linebreak whitespace — only line breaks are transformed', () => {
    expect(debugLogLine('  {"a":1}\t \n', now)).toBe(`${now}   {"a":1}\t \n`);
  });
});
