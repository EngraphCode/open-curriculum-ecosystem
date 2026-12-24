import { describe, expect, it } from 'vitest';

import { goAheadLink, statedSignOffClass } from './sign-off-class.js';

/** The class as descriptions state it, and the record of the owner's go-ahead: text in, reading out. */

const PULL_REQUEST = { owner: 'acme', repoName: 'widgets', prNumber: 42 };
const COMMENT = 'https://github.com/acme/widgets/pull/42#issuecomment-9100';

describe('statedSignOffClass', () => {
  it.each([
    ['a sentence', 'Sign-off class A: no app runs these files.', 'A'],
    ["the template's line, filled in", 'Sign-off class: A, because no app runs these files.', 'A'],
    ['a comma after the letter', 'Sign-off class B, proof: the suite passes.', 'B'],
    ['a bracket after the letter', 'Sign-off class A (no production effect): tooling.', 'A'],
    ['a colon before the letter', 'Sign-off class: A.', 'A'],
    ['a list item', '- Sign-off class: C. The change sets where text goes.', 'C'],
    ['bold, closed after the letter', '**Sign-off class: A.** Only Markdown changes.', 'A'],
    ['bold, closed before the letter', '**Sign-off class**: A. Only Markdown changes.', 'A'],
    ['words after the letter', 'Sign-off class: B is the nearest, since the CLI runs it.', 'B'],
    ['a later sentence of a line', 'None. **Sign-off class: A (no effect):** no app.', 'A'],
    ['a heading that holds it', '## Sign-off class: A, no production effect', 'A'],
    ['a heading above the letter', '## Sign-off class\n\nA: no production effect.', 'A'],
    ['a heading above the class', '## Sign-off\r\n\r\nClass A: Markdown only.', 'A'],
  ])('reads %s', (_form, body, expected) => {
    expect(statedSignOffClass(body)).toBe(expected);
  });

  it('takes the highest of the classes stated', () => {
    const body = 'Sign-off class A: tooling.\n\nSign-off class C: the proxy changes too.';

    expect(statedSignOffClass(body)).toBe('C');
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
    ['a comment that GitHub hides', '<!--\nSign-off class A: say why.\n-->'],
    ['an example in a code block', '```text\nSign-off class A: say why.\n```'],
    ['a quotation', '> Sign-off class A: no production effect.'],
  ])('reads none in %s', (_form, body) => {
    expect(statedSignOffClass(body)).toBeUndefined();
  });
});

describe('goAheadLink', () => {
  it.each([
    ['a bare link', `Owner's go-ahead: ${COMMENT}`],
    ['a list item in bold', `- **The owner’s go-ahead:** ${COMMENT}.`],
    ['a named link', `Owner's go-ahead: [the record](${COMMENT})`],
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
