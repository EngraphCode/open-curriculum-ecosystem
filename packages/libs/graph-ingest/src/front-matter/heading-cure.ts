/**
 * What an author is told to do with a heading that no plan has.
 *
 * @packageDocumentation
 */

/** Where an author finds what a page of each level may hold. */
const TEMPLATES =
  'in `.agent/skills/planning/plan/assets/` of the repository that the command is run in';

/** Headings that plans once had, with where the text of each goes now. */
const OLD_HEADINGS: ReadonlyMap<string, string> = new Map([
  ['The change wanted', 'Its text goes under `## Impact`.'],
  ['For whom', 'Each of its people gets an entry under `## Who gains`.'],
  [
    'How it would be seen',
    'Its text goes in the front matter, in the `shows` of a proof of its `criteria`.',
  ],
]);

/**
 * What to do with a heading that no plan has.
 *
 * @param heading - its words
 * @param title - the words of a heading that may be the title of the plan, with a `#` too many
 */
export function headingCure(heading: string, title: string | undefined): string {
  if (heading === title) {
    return 'If it is the title of the plan, write it with one `#`.';
  }
  const place = OLD_HEADINGS.get(heading);
  return place === undefined
    ? `What still holds of its text goes in the field, or under the heading, that the template of its level has for it, ${TEMPLATES}.`
    : `${place} The template of its level, ${TEMPLATES}, has all that it may hold.`;
}
