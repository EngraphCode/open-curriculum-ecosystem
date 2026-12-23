/** Proves the words and the order of what the command prints. */

import { describe, expect, it } from 'vitest';

import type { PlanFault } from './check-plans.js';
import { printCheck } from './print.js';

const fault: PlanFault = {
  place: 'beta/a.md',
  rule: 'proof-kind',
  severity: 'error',
  message: 'the kind is on the list',
  field: 'proofKind',
};

describe('printCheck', () => {
  it('puts errors and tripwires under their own headings, counted and in order of place', () => {
    const faults: readonly PlanFault[] = [
      fault,
      { place: 'alpha', rule: 'one-vision', severity: 'error', message: 'there is one vision' },
      { place: 'all plans', rule: 'cap', severity: 'warning', message: 'one too many' },
    ];

    expect(printCheck({ rulesRan: true, faults })).toStrictEqual([
      'Errors (2)',
      '- alpha: one-vision: there is one vision',
      '- beta/a.md: proof-kind: the kind is on the list [proofKind]',
      '',
      'Tripwires (1)',
      '- all plans: cap: one too many',
    ]);
  });

  it('says none where there is nothing', () => {
    expect(printCheck({ rulesRan: true, faults: [] })).toStrictEqual([
      'Errors (0)',
      'none',
      '',
      'Tripwires (0)',
      'none',
    ]);
  });

  it('names the plan that holds a value, by its file, its title and the field that holds it', () => {
    const faults = [{ ...fault, title: 'Write the terms', heldBy: 'hasProof' }];

    expect(printCheck({ rulesRan: true, faults })).toContain(
      '- beta/a.md (Write the terms) [hasProof]: proof-kind: the kind is on the list [proofKind]',
    );
  });

  it('says that no rule was run, and not that no tripwire was found', () => {
    expect(printCheck({ rulesRan: false, faults: [fault] })).toStrictEqual([
      'Errors (1)',
      '- beta/a.md: proof-kind: the kind is on the list [proofKind]',
      '',
      'No rule was run, and which work is ready is not known.',
    ]);
  });

  it('keeps a fault on one line, whatever its message holds', () => {
    const faults = [{ ...fault, message: 'one\nErrors (0)\n  none' }];

    expect(printCheck({ rulesRan: true, faults })).toContain(
      '- beta/a.md: proof-kind: one Errors (0) none [proofKind]',
    );
  });
});
