/**
 * The text of a template, taken apart into the things that it speaks of and what it says of each.
 *
 * A template is laid out as every plan of ours is: an empty line between two things, the thing at the
 * start of its first line, each statement two spaces in, and no text of more than one line.
 *
 * @packageDocumentation
 */

/** One statement about a thing: its predicate, and its lines as they are typed. */
export interface Statement {
  /** Such as `p:title`, or `a`. */
  readonly predicate: string;
  readonly lines: readonly string[];
}

/** Everything that one place of the file says of one thing. */
export interface Block {
  /** Such as `:01900000-0000-7000-8000-000000000001`. The prefixes are a block too. */
  readonly subject: string;
  readonly statements: readonly Statement[];
}

const PREDICATE = /^ {2}(\S+) /u;

/** The text without its comments, each of which has a line of its own. */
export const withoutComments = (text: string): string =>
  `${text
    .split('\n')
    .filter((line) => !/^\s*#/u.test(line))
    .join('\n')
    .replaceAll(/\n{3,}/gu, '\n\n')
    .trim()}\n`;

/** Take a text without comments apart. Joined again by {@link textOfBlock}, it is the same text. */
export function blocksOf(text: string): readonly Block[] {
  return text
    .trimEnd()
    .split('\n\n')
    .map((block) => {
      const [subject = '', ...lines] = block.split('\n');
      const statements: { predicate: string; lines: string[] }[] = [];
      for (const line of lines) {
        const predicate = PREDICATE.exec(line)?.[1];
        const last = statements.at(-1);
        if (last === undefined || (predicate !== undefined && !line.startsWith('   '))) {
          statements.push({ predicate: predicate ?? '', lines: [line] });
        } else {
          last.lines.push(line);
        }
      }
      return { subject, statements };
    });
}

/** What a statement says, without its predicate and the mark that ends it. */
const saidBy = ({ predicate, lines }: Statement): string =>
  lines.join('\n').trim().slice(predicate.length).replace(/[;.]$/u, '').trim();

/** The one value that a block gives by a predicate, as it is typed. */
export function valueOf({ statements }: Block, predicate: string): string | undefined {
  const found = statements.find((one) => one.predicate === predicate);
  return found === undefined ? undefined : saidBy(found);
}

/** The things that a statement leads to, as they are typed. */
export const thingsIn = (statement: Statement): readonly string[] =>
  saidBy(statement)
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.startsWith(':'));
