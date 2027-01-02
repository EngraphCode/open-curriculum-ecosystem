import { describe, expect, it } from 'vitest';

import type { RefFormatOracle } from './ref-format.js';
import { parseRetireArgs } from './retire-args.js';
import { failureMessage } from './test-helpers/result-failure.js';
import { ok } from '@oaknational/result';

/**
 * The `merge-bot retire` argv contract: one required `--branch`, legal by
 * git's grammar AND inside the command's URL-safe name list, `--json`, and
 * `--abandoned-by`, one printable line.
 * The ref-format oracle is an injected fake (a constant answer), so git's
 * grammar here is a table.
 */

/** A ref-format oracle under which git's grammar accepts every name. */
const everyNameLegal: RefFormatOracle = () => ok(true);
/** A ref-format oracle under which git's grammar rejects every name. */
const nothingLegal: RefFormatOracle = () => ok(false);
const seams = { refFormatOracle: everyNameLegal };

describe('parseRetireArgs', () => {
  it('parses the full flag line', () => {
    expect(parseRetireArgs(['--branch', 'feat/branch-retire', '--json'], seams)).toEqual({
      ok: true,
      value: { branch: 'feat/branch-retire', json: true, abandonedBy: undefined },
    });
  });

  it('reads where the branch was abandoned', () => {
    const argv = ['--branch', 'a', '--abandoned-by', ' the comment that closed it '];

    expect(parseRetireArgs(argv, seams)).toMatchObject({
      ok: true,
      value: { abandonedBy: 'the comment that closed it' },
    });
  });

  it.each([
    { what: 'missing', argv: [] },
    { what: 'blank', argv: ['  '] },
    { what: 'the next flag', argv: ['--json'] },
    { what: 'two lines', argv: ['a\nb'] },
    { what: 'two lines by a separator', argv: ['a\u2028b'] },
    { what: 'a control character', argv: ['a\u001b[2J'] },
    { what: 'given twice', argv: ['a', '--abandoned-by', 'b'] },
  ])('refuses a citation that is $what', ({ argv }) => {
    const parsed = parseRetireArgs(['--branch', 'a', '--abandoned-by', ...argv], seams);

    expect(failureMessage(parsed)).toContain('--abandoned-by');
    expect(failureMessage(parsed)).not.toContain('\u001b');
  });

  it('requires --branch: there is no current-branch default for a delete', () => {
    expect(failureMessage(parseRetireArgs(['--json'], seams))).toContain('--branch');
  });

  it.each(['issue#12', '%2e%2e/tags/v1'])(
    'refuses a git-legal name outside the URL-safe list: %s',
    (name) => {
      expect(failureMessage(parseRetireArgs(['--branch', name], seams))).toContain('by hand');
    },
  );

  it("refuses a name git's grammar rejects", () => {
    expect(parseRetireArgs(['--branch', 'feat/x'], { refFormatOracle: nothingLegal }).ok).toBe(
      false,
    );
  });

  it.each(['--force', '-f'])(
    'refuses %s by name: a refusal is surfaced, never overridden',
    (flag) => {
      expect(failureMessage(parseRetireArgs([flag, '--branch', 'feat/x'], seams))).toContain(flag);
    },
  );

  it('refuses a repeated --branch and an unknown argument', () => {
    expect(parseRetireArgs(['--branch', 'a', '--branch', 'b'], seams).ok).toBe(false);
    expect(parseRetireArgs(['--branch', 'a', '--prune'], seams).ok).toBe(false);
  });

  it.each([
    ['--branch', 'a', '--x\u001b[2J'],
    ['--branch', 'a\u001b[2J'],
    ['--branch', '-\u001b[2J'],
  ])('echoes a refused argument without its control characters: %j', (...argv) => {
    const parsed = parseRetireArgs(argv, seams);

    expect(parsed.ok).toBe(false);
    expect(failureMessage(parsed)).not.toContain('\u001b');
  });
});
