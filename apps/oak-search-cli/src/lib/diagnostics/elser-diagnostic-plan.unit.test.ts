import { unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';
import { planDiagnosticRun } from './elser-diagnostic-plan';

describe('planDiagnosticRun', () => {
  it.each([[[]], [['--limit', '10']], [['--unknown']]])(
    'refuses the primary target, whatever the options (%j), and says why',
    (args) => {
      expect(unwrapErr(planDiagnosticRun(args, 'primary')).message).toContain('live search');
    },
  );

  it('writes only to sandbox names when the sandbox is the target', () => {
    const result = planDiagnosticRun([], 'sandbox');

    expect(result).toEqual({
      ok: true,
      value: {
        limit: undefined,
        subject: undefined,
        indexNames: {
          lessons: 'oak_lessons_sandbox',
          units: 'oak_units_sandbox',
          unitRollup: 'oak_unit_rollup_sandbox',
        },
      },
    });
  });

  it.each([[['--limit', '10', '--subject', 'maths']], [['--limit=10', '--subject=maths']]])(
    'limits the run by the options given as %j',
    (args) => {
      expect(planDiagnosticRun(args, 'sandbox')).toMatchObject({
        ok: true,
        value: { limit: 10, subject: 'maths' },
      });
    },
  );

  it.each([
    ['an unknown option', ['--dry-run']],
    ['a misspelt option', ['--limits', '10']],
    ['text that belongs to no option', ['10']],
    ['a limit with no value', ['--limit']],
    ['an empty limit', ['--limit=']],
    ['a limit of zero', ['--limit', '0']],
    ['a negative limit', ['--limit=-5']],
    ['a limit that is only partly a number', ['--limit', '10abc']],
    ['a limit too large to be exact', ['--limit', '99999999999999999999']],
    ['a subject with no value', ['--subject']],
    ['a subject that does not exist', ['--subject', 'mathz']],
  ])('refuses %s', (_, args) => {
    expect(planDiagnosticRun(args, 'sandbox').ok).toBe(false);
  });
});
