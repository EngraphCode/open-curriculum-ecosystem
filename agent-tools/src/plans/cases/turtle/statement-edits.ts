/**
 * A changed plan as what it takes out of the Turtle of another and what it puts in: whole sentences,
 * each all that is said of one thing. So an edit names a thing by its address, and never by how a line
 * of text is laid out.
 *
 * @packageDocumentation
 */

/** What a case does to one plan. */
export interface StatementEdits {
  /** The file whose Turtle it begins with, or nothing for a plan that is new. */
  readonly of?: string;
  /** The address of each thing of which all that is said goes. */
  readonly takes?: readonly string[];
  /** The sentences that come. */
  readonly puts?: readonly string[];
}

/** The sentences of a file that the converter wrote, its prefixes as the first. */
const sentencesOf = (text: string): readonly string[] =>
  text.split(/\n\n(?=[:<_])/u).map((one) => one.trimEnd());

const subjectOf = (sentence: string): string => sentence.slice(0, sentence.indexOf('\n'));

/** What makes one text of the other, where both are as the converter writes them. */
export function editsBetween(of: string | undefined, before: string, text: string): StatementEdits {
  const [then, now] = [sentencesOf(before), sentencesOf(text)];
  const [had, has] = [new Set(then), new Set(now)];
  const takes = then.filter((one) => !has.has(one)).map(subjectOf);
  const puts = now.filter((one) => !had.has(one));
  return {
    ...(of !== undefined && { of }),
    ...(takes.length > 0 && { takes }),
    ...(puts.length > 0 && { puts }),
  };
}

/** Make the edits to a text. */
export function withEdits(before: string, { takes = [], puts = [] }: StatementEdits): string {
  const gone = new Set(takes);
  const kept = sentencesOf(before).filter((one) => !gone.has(subjectOf(one)));
  return `${[...kept, ...puts].filter((one) => one !== '').join('\n\n')}\n`;
}
