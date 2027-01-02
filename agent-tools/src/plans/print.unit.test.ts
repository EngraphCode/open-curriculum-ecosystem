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

/** What stands under the errors where no number is passed. */
const NONE_TO_REVIEW = ['', 'To review (0)', 'none'];

/** The same where a file could not be read whole, and nothing that was found may follow from it. */
const NONE_KNOWN = [
  '',
  'To review (at least 0)',
  'none',
  '',
  'Not certain until the files above are mended (0)',
  'none',
];

describe('printCheck', () => {
  it('puts the errors under a heading, counted and in order of place', () => {
    const faults: readonly PlanFault[] = [
      fault,
      { place: 'all plans', rule: 'one-vision', message: 'there is one vision' },
    ];

    expect(printCheck({ rulesRan: true, faults, toReview: [] })).toStrictEqual([
      'Errors (2)',
      '- all plans: one-vision: there is one vision',
      '- beta/a.md: proof-kind: the kind is on the list [kind]',
      ...NONE_TO_REVIEW,
    ]);
  });

  it('puts what to review under the errors, counted and in order of place', () => {
    const toReview: readonly PlanFault[] = [
      { place: 'beta/b.md', rule: 'cap-work-plans', message: 'there are 13' },
      { place: 'all plans', rule: 'cap-live-in-all', message: 'there are 5' },
    ];

    expect(printCheck({ rulesRan: true, faults: [], toReview })).toStrictEqual([
      'Errors (0)',
      'none',
      '',
      'To review (2)',
      '- all plans: cap-live-in-all: there are 5',
      '- beta/b.md: cap-work-plans: there are 13',
    ]);
  });

  it('says none where there is nothing', () => {
    expect(printCheck({ rulesRan: true, faults: [], toReview: [] })).toStrictEqual([
      'Errors (0)',
      'none',
      ...NONE_TO_REVIEW,
    ]);
  });

  it('names the plan that holds a value, by its file, its title and the field that holds it', () => {
    const faults = [{ ...fault, title: 'Write the terms', heldBy: 'proofs' }];

    expect(printCheck({ rulesRan: true, faults, toReview: [] })).toContain(
      '- Write the terms (beta/a.md) [proofs]: proof-kind: the kind is on the list [kind]',
    );
  });

  it('names a thing of the ontology by its words, and not by its address', () => {
    const place = 'in no plan (https://example.org/oce/theme/soil)';
    const faults = [{ ...fault, place, inWords: 'in no plan (soil)' }];

    expect(printCheck({ rulesRan: true, faults, toReview: [] })).toContain(
      '- in no plan (soil): proof-kind: the kind is on the list [kind]',
    );
  });

  it('says which errors to mend first, where some are of files that could not be read', () => {
    const unread = { place: 'alpha/b.md', rule: 'plan-not-turtle', message: 'it is Markdown' };
    const faults = [fault, unread];

    expect(printCheck({ rulesRan: true, faults, ofReading: [unread], toReview: [] })).toStrictEqual(
      [
        'Errors (at least 2)',
        '- alpha/b.md: plan-not-turtle: it is Markdown',
        '- beta/a.md: proof-kind: the kind is on the list [kind]',
        '',
        'Mend first what is told by plan-not-turtle. No rule sees what could not be read, so more may be wrong than is told here. An error that rests on plans with no link to such a file may still follow from it.',
        ...NONE_KNOWN,
      ],
    );
  });

  it('does not say to mend first here what main alone has wrong', () => {
    const unread = { place: 'alpha/b.md', rule: 'plan-not-turtle', message: 'it is Markdown' };
    const onMain = { place: 'alpha/c.md', rule: 'unreadable-on-main', message: 'it is bad' };
    const told = [unread, { ...onMain, isOnMain: true as const }];
    const lines = printCheck({ rulesRan: true, faults: told, ofReading: told, toReview: [] });

    expect(lines.filter((line) => line.includes(' told by '))).toStrictEqual([
      'Mend first what is told by plan-not-turtle. No rule sees what could not be read, so more may be wrong than is told here. An error that rests on plans with no link to such a file may still follow from it.',
      'What is told by unreadable-on-main is wrong on main, and each such error says what ends it. No rule sees what could not be read there, so an error of another plan may follow from it.',
    ]);
  });

  it('names each plan that is linked with a file that could not be read whole', () => {
    const unread = { place: 'alpha/b.md', rule: 'plan-not-turtle', message: 'it is Markdown' };
    const linkedWithUnread = [
      { place: 'alpha/c.ttl', title: 'The\nshelf' },
      { place: 'alpha/d.ttl' },
    ];
    const checked = { rulesRan: true, faults: [unread], ofReading: [unread], toReview: [] };

    expect(printCheck({ ...checked, linkedWithUnread })).toStrictEqual([
      'Errors (at least 1)',
      '- alpha/b.md: plan-not-turtle: it is Markdown',
      '',
      'Mend first what is told by plan-not-turtle. No rule sees what could not be read, so more may be wrong than is told here. An error that rests on plans with no link to such a file may still follow from it.',
      'Each of these is linked with a file that could not be read whole, so what the rules find in it is not certain, and more may be wrong in it:',
      String.raw`- The\nshelf (alpha/c.ttl)`,
      '- alpha/d.ttl',
      ...NONE_KNOWN,
    ]);
  });

  it('names each file that was left out whole, as one that no rule has judged', () => {
    const unread = { place: 'alpha/b.md', rule: 'plan-not-turtle', message: 'it is Markdown' };
    const leftOutWhole = [{ place: 'alpha/d.ttl' }, { place: 'alpha/b\n.md' }];
    const checked = { rulesRan: true, faults: [unread], ofReading: [unread], toReview: [] };

    expect(printCheck({ ...checked, leftOutWhole })).toStrictEqual([
      'Errors (at least 1)',
      '- alpha/b.md: plan-not-turtle: it is Markdown',
      '',
      'Mend first what is told by plan-not-turtle. No rule sees what could not be read, so more may be wrong than is told here. An error that rests on plans with no link to such a file may still follow from it.',
      'Each of these has a fault, and was left out whole, so no rule has judged it:',
      String.raw`- alpha/b\n.md`,
      '- alpha/d.ttl',
      ...NONE_KNOWN,
    ]);
  });

  it('names each file that was read in part, and says that what is found in it is not certain', () => {
    const unread = { place: 'alpha/b.ttl', rule: 'unknown-key', message: 'it has `priority`' };
    const readInPart = [{ place: 'alpha/b.ttl', title: 'The\nshelf' }];
    const checked = { rulesRan: true, faults: [unread], ofReading: [unread], toReview: [] };

    expect(printCheck({ ...checked, readInPart })).toStrictEqual([
      'Errors (at least 1)',
      '- alpha/b.ttl: unknown-key: it has `priority`',
      '',
      'Mend first what is told by unknown-key. No rule sees what could not be read, so more may be wrong than is told here. An error that rests on plans with no link to such a file may still follow from it.',
      'Each of these has a fault, and was read as far as it goes, so that the other plans are judged with what it says. What the rules find in it is not certain until it is mended:',
      String.raw`- The\nshelf (alpha/b.ttl)`,
      ...NONE_KNOWN,
    ]);
  });

  it('puts what is not certain under a heading of its own, each with the files that it may follow from', () => {
    const unread = { place: 'alpha/b.md', rule: 'plan-not-turtle', message: 'it is Markdown' };
    const from = { place: 'alpha/b.md' };
    const notCertain = [
      { ...fault, mayFollowFrom: [{ place: 'alpha/c.md', title: 'The\nshelf' }, from] },
      {
        place: 'beta/b.md',
        rule: 'cap',
        message: 'there are 13',
        mayFollowFrom: [from],
        asksForReview: true as const,
      },
    ];
    const checked = { rulesRan: true, faults: [unread], ofReading: [unread], toReview: [] };

    expect(printCheck({ ...checked, notCertain }).slice(-3)).toStrictEqual([
      'Not certain until the files above are mended (2)',
      String.raw`- beta/a.md: proof-kind: the kind is on the list [kind] (may follow from: The\nshelf (alpha/c.md), alpha/b.md)`,
      '- beta/b.md: cap: asks for a review: there are 13 (may follow from: alpha/b.md)',
    ]);
  });

  it('gives the whole count where a link that leads nowhere is all that was found in reading', () => {
    const nowhere = { place: 'alpha/b.ttl', rule: 'links-nowhere', message: 'it leads nowhere' };
    const lines = printCheck({
      rulesRan: true,
      faults: [nowhere],
      ofReading: [nowhere],
      toReview: [],
    });

    expect(lines).toContain('Errors (1)');
    expect(lines.slice(-3)).toStrictEqual(NONE_TO_REVIEW);
  });

  it('says that no rule was run', () => {
    expect(printCheck({ rulesRan: false, faults: [fault], toReview: [] })).toStrictEqual([
      'Errors (1)',
      '- beta/a.md: proof-kind: the kind is on the list [kind]',
      '',
      'No rule was run, and what waits for what is not known.',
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

    expect(printCheck({ rulesRan: true, faults, toReview: [] })).toStrictEqual([
      'Errors (1)',
      line,
      ...NONE_TO_REVIEW,
    ]);
  });
});
