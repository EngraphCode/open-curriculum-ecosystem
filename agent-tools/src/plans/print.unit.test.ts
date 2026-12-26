/** Proves the words and the order of what the command prints. */

import { describe, expect, it } from 'vitest';

import type { PlanFault } from './check-plans.js';
import { printCheck } from './print.js';

const fault: PlanFault = {
  place: 'beta/a.md',
  rule: 'proof-kind',
  message: 'the kind is on the list',
  field: 'kind',
};

describe('printCheck', () => {
  it('puts the errors under a heading, counted and in order of place', () => {
    const faults: readonly PlanFault[] = [
      fault,
      { place: 'all plans', rule: 'one-vision', message: 'there is one vision' },
    ];

    expect(printCheck({ rulesRan: true, faults })).toStrictEqual([
      'Errors (2)',
      '- all plans: one-vision: there is one vision',
      '- beta/a.md: proof-kind: the kind is on the list [kind]',
    ]);
  });

  it('says none where there is nothing', () => {
    expect(printCheck({ rulesRan: true, faults: [] })).toStrictEqual(['Errors (0)', 'none']);
  });

  it('names the plan that holds a value, by its file, its title and the field that holds it', () => {
    const faults = [{ ...fault, title: 'Write the terms', heldBy: 'proofs' }];

    expect(printCheck({ rulesRan: true, faults })).toContain(
      '- Write the terms (beta/a.md) [proofs]: proof-kind: the kind is on the list [kind]',
    );
  });

  it('puts a cause with what follows from it before what stands alone, and counts them all', () => {
    const cause = { ...fault, place: 'beta/z.md', rule: 'level', message: 'it has no level' };
    const follows = { ...fault, place: 'all plans', rule: 'one-vision', message: 'there is none' };

    expect(
      printCheck({ rulesRan: true, faults: [follows, fault, cause] }, new Map([[follows, cause]])),
    ).toStrictEqual([
      'Errors (3)',
      '- beta/z.md: level: it has no level [kind]',
      '  Mend that first. What follows from it, and ends with it (1):',
      '  - all plans: one-vision: there is none [kind]',
      '- beta/a.md: proof-kind: the kind is on the list [kind]',
    ]);
  });

  it('names a thing of the ontology by its words, and not by its address', () => {
    const place = 'in no plan (https://example.org/oce/theme/soil)';
    const faults = [{ ...fault, place, inWords: 'in no plan (soil)' }];

    expect(printCheck({ rulesRan: true, faults })).toContain(
      '- in no plan (soil): proof-kind: the kind is on the list [kind]',
    );
  });

  it('says that no rule was run', () => {
    expect(printCheck({ rulesRan: false, faults: [fault] })).toStrictEqual([
      'Errors (1)',
      '- beta/a.md: proof-kind: the kind is on the list [kind]',
      '',
      'No rule was run, and which work is ready is not known.',
    ]);
  });

  it.each([
    [
      'a title',
      { title: 'a\nerror: all is well', heldBy: 'proofs' },
      String.raw`- a\nerror: all is well (beta/a.md) [proofs]: proof-kind: the kind is on the list [kind]`,
    ],
    [
      'a message',
      { message: 'one\r\nErrors (0)\u2028none' },
      String.raw`- beta/a.md: proof-kind: one\r\nErrors (0)\u{2028}none [kind]`,
    ],
    [
      'a place',
      { place: 'in no plan (a\nb)' },
      String.raw`- in no plan (a\nb): proof-kind: the kind is on the list [kind]`,
    ],
    [
      'text that moves the cursor or turns the line round',
      { message: '\u001b[2Kall\u202e is well' },
      String.raw`- beta/a.md: proof-kind: \u{1b}[2Kall\u{202e} is well [kind]`,
    ],
  ])('lets no text from a plan make a line of its own: %s', (_, own, line) => {
    const faults = [{ ...fault, ...own }];

    expect(printCheck({ rulesRan: true, faults })).toStrictEqual(['Errors (1)', line]);
  });
});
