/** Proves the words and the order of what the command prints. */

import { blankNode, literal, namedNode } from '@oaknational/graph-core/data-factory';
import type { Row } from '@oaknational/graph-validate';
import { describe, expect, it } from 'vitest';

import type { PlanFault } from './check-plans.js';
import { printCheck, printRows } from './print.js';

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

  it.each([
    [
      'a title',
      { title: 'a\nerror: all is well', heldBy: 'hasProof' },
      String.raw`- beta/a.md (a\nerror: all is well) [hasProof]: proof-kind: the kind is on the list [proofKind]`,
    ],
    [
      'a message',
      { message: 'one\r\nErrors (0)\u2028none' },
      String.raw`- beta/a.md: proof-kind: one\r\nErrors (0)\u{2028}none [proofKind]`,
    ],
    [
      'a place',
      { place: 'in no plan (a\nb)' },
      String.raw`- in no plan (a\nb): proof-kind: the kind is on the list [proofKind]`,
    ],
    [
      'text that moves the cursor or turns the line round',
      { message: '\u001b[2Kall\u202e is well' },
      String.raw`- beta/a.md: proof-kind: \u{1b}[2Kall\u{202e} is well [proofKind]`,
    ],
  ])('lets no text from a plan make a line of its own: %s', (_, own, line) => {
    const faults = [{ ...fault, ...own }];

    expect(printCheck({ rulesRan: true, faults }).slice(0, 3)).toStrictEqual([
      'Errors (1)',
      line,
      '',
    ]);
  });
});

describe('printRows', () => {
  it('gives each row a line, with every column that has a value', () => {
    const number = namedNode('http://www.w3.org/2001/XMLSchema#integer');
    const rows: readonly Row[] = [
      new Map<string, NonNullable<ReturnType<Row['get']>>>([
        ['plan', namedNode('https://example.org/a')],
        ['title', literal('a "b"\nRows (0)')],
        ['open', literal('3', number)],
      ]),
      new Map([['part', blankNode('b7')]]),
      new Map(),
    ];

    expect(printRows(rows)).toStrictEqual([
      'Rows (3)',
      String.raw`- ?plan <https://example.org/a> ?title "a "b"\nRows (0)" ?open 3`,
      '- ?part (a part with no name)',
      '- (no column has a value)',
    ]);
  });

  it('says none where there is no row', () => {
    expect(printRows([])).toStrictEqual(['Rows (0)', 'none']);
  });
});
