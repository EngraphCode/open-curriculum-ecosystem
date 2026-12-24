import { describe, expect, it } from 'vitest';

import { goAheadLink, readSignOffClass } from './sign-off-class.js';

/** The class as descriptions state it, and the record of the owner's go-ahead: text in, reading out. */

const PULL_REQUEST = { owner: 'acme', repoName: 'widgets', prNumber: 42 };
const COMMENT = 'https://github.com/acme/widgets/pull/42#issuecomment-9100';

describe('readSignOffClass', () => {
  it.each([
    ['a sentence', 'Sign-off class A: no app runs these files.', 'A'],
    ["the template's line, filled in", 'Sign-off class: A, because no app runs these files.', 'A'],
    ['a comma after the letter', 'Sign-off class B, proof: the suite passes.', 'B'],
    ['a bracket after the letter', 'Sign-off class A (no production effect): tooling.', 'A'],
    ['a colon before the letter', 'Sign-off class: A.', 'A'],
    ['a list item', '- Sign-off class: C. The change sets where text goes.', 'C'],
    ['a ticked list item', '- [x] Sign-off class A: only the docs.', 'A'],
    ['bold, closed after the letter', '**Sign-off class: A.** Only Markdown changes.', 'A'],
    ['bold, closed before the letter', '**Sign-off class**: A. Only Markdown changes.', 'A'],
    ['a letter in backticks', 'Sign-off class: `C`, the proxy.', 'C'],
    ['words after the letter', 'Sign-off class: B is the nearest, since the CLI runs it.', 'B'],
    ['a reason that opens with the word A', 'Sign-off class A - A change of wording.', 'A'],
    ['the same after an en dash', 'Sign-off class A \u2013 A change of wording.', 'A'],
    ['small letters', 'sign-off class c: the proxy.', 'C'],
    ['capitals', 'SIGN-OFF CLASS C: the proxy.', 'C'],
    ['a non-breaking hyphen', 'Sign\u2011off class C: the proxy.', 'C'],
    ['a space for the hyphen', 'Sign off class C: the proxy.', 'C'],
    ['one word', 'Signoff class C: the proxy.', 'C'],
    ['a later sentence of a line', 'None. **Sign-off class: A (no effect):** no app.', 'A'],
    ['a heading that holds it', '## Sign-off class: A, no production effect', 'A'],
    ['a heading above the letter', '## Sign-off class\n\nA: no production effect.', 'A'],
    ['a heading above the class', '## Sign-off\r\n\r\nClass A: Markdown only.', 'A'],
    ['the ticked one of a list', '## Sign-off class\n\n- [ ] A\n- [x] C', 'C'],
    ['a class spoken of elsewhere', 'Sign-off class A: docs.\n\nThe page describes class C.', 'A'],
    ['a later section', '## Sign-off\n\nClass A: docs.\n\n## Risks\n\nPlan C is slower.', 'A'],
    ['a comment opened in code', 'It reads `<!--` too.\n\nSign-off class C: the proxy.', 'C'],
  ])('reads %s', (_form, body, name) => {
    expect(readSignOffClass(body)).toStrictEqual({ kind: 'stated', name });
  });

  it.each([
    ['two statements', 'Sign-off class A: tooling.\n\nSign-off class C: the proxy changes too.'],
    ['two in one line', 'Sign-off class A for the tools. Sign-off class C for the proxy.'],
  ])('takes the highest of %s', (_form, body) => {
    expect(readSignOffClass(body)).toStrictEqual({ kind: 'stated', name: 'C' });
  });

  it.each([
    ['a class for each part', 'Sign-off class A for the scripts, C for the sign-in.', 'A', 'C'],
    ['each part in brackets', 'Sign-off class A (scripts) and C (sign-in).', 'A', 'C'],
    ['two joined by a sign', 'Sign-off class A & D.', 'A', 'D'],
    ['a class since changed', 'Sign-off class B at first, now class C.', 'B', 'C'],
    ['a small letter after the word', 'Sign-off class A; class c for the sign-in.', 'A', 'C'],
    ['the next line', 'Sign-off class A: the scripts.\nThe sign-in is C.', 'A', 'C'],
    ['a list under a heading', '## Sign-off class\n\n- A: the docs\n- C: the sign-in', 'A', 'C'],
    [
      'a later paragraph under the heading',
      '## Sign-off\n\nClass A: docs.\n\nThe sign-in is class C.',
      'A',
      'C',
    ],
    [
      'a choice left open beside it',
      'Sign-off class A: docs.\n\nSign-off class: A, B, C or D, because REASON',
      'A',
      'C',
    ],
  ])('finds the class unclear in %s', (_form, body, name, other) => {
    expect(readSignOffClass(body)).toStrictEqual({ kind: 'unclear', name, other });
  });

  it.each([
    ['A', 'Sign-off class: A, because REASON'],
    ['C', '- Sign-off class: C, because REASON'],
  ])('finds the reason missing for class %s', (name, body) => {
    expect(readSignOffClass(body)).toStrictEqual({ kind: 'no-reason', name });
  });

  it.each([
    ['an empty description', ''],
    ['another kind of class', '- Intake: class — prose; budget — 2'],
    ['a class spoken of in passing', 'It leaves what any sign-off class A change needs alone.'],
    ['a choice left open', 'Sign-off class: A, B, C or D'],
    [
      "the pull request template's line, not filled in",
      'Sign-off class: A, B, C or D, because REASON',
    ],
    ['a choice between two', 'Sign-off class A or B: to be settled.'],
    ['a heading with no class under it', '## Sign-off\n\nA reviewer read it.'],
    ['a class heading above a sentence', '## Sign-off class\n\nA reviewer read it.'],
    ['a letter alone further down', '## Sign-off class\n\nA reviewer read it.\nB'],
    ['an unticked list item', '- [ ] Sign-off class A'],
    ['a comment that GitHub hides', '<!--\nSign-off class A: say why.\n-->'],
    ['an example in a code block', '```text\nSign-off class A: say why.\n```'],
    ['a quotation', '> Sign-off class A: no production effect.'],
    ['a later sentence of a quotation', '> It says so. Sign-off class A: no effect.'],
  ])('reads none in %s', (_form, body) => {
    expect(readSignOffClass(body)).toStrictEqual({ kind: 'none' });
  });
});

describe('goAheadLink', () => {
  it.each([
    ['a bare link', `Owner's go-ahead: ${COMMENT}`],
    ['a list item in bold', `- **The owner’s go-ahead:** ${COMMENT}.`],
    ['a link in angle brackets', `Go-ahead: <${COMMENT}>`],
  ])('reads %s', (_form, body) => {
    expect(goAheadLink(body, PULL_REQUEST)).toBe(COMMENT);
  });

  it('reads a link to a review', () => {
    const review = 'https://github.com/Acme/widgets/pull/42#pullrequestreview-77';

    expect(goAheadLink(`Owner's go-ahead: ${review}`, PULL_REQUEST)).toBe(review);
  });

  it.each([
    ['no such line', 'Sign-off class C: the proxy changes.'],
    ['words and no link', "Owner's go-ahead: given on 22 December."],
    ['a go-ahead still awaited', `Owner's go-ahead: awaited, asked in ${COMMENT}`],
    ['a request behind a named link', `Owner's go-ahead: [requested](${COMMENT})`],
    ['a link with words after it', `Owner's go-ahead: ${COMMENT} (asked, no answer yet)`],
    ['an unticked list item', `- [ ] Owner's go-ahead: ${COMMENT}`],
    ['a link that is for something else', `Specialist review: ${COMMENT}`],
    ['the pull request itself', "Owner's go-ahead: https://github.com/acme/widgets/pull/42"],
    [
      'another pull request',
      "Owner's go-ahead: https://github.com/acme/widgets/pull/41#issuecomment-9100",
    ],
    [
      'another repository',
      "Owner's go-ahead: https://github.com/acme/gadgets/pull/42#issuecomment-9100",
    ],
    ['a comment that GitHub hides', `<!-- \nOwner's go-ahead: ${COMMENT}\n-->`],
  ])('reads none in %s', (_form, body) => {
    expect(goAheadLink(body, PULL_REQUEST)).toBeUndefined();
  });
});
