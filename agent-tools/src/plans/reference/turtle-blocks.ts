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

/** Take a text without comments apart. The prefixes apart, {@link textOfBlocks} makes the same text of it again. */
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

/** Put things and what is said of them back into one text, each statement with the mark that is due there. */
export const textOfBlocks = (blocks: readonly Block[]): string =>
  `${blocks
    .map(({ subject, statements }) =>
      [
        subject,
        ...statements.map(
          ({ lines }, index) =>
            `${lines.join('\n').replace(/ [;.]$/u, '')} ${index === statements.length - 1 ? '.' : ';'}`,
        ),
      ].join('\n'),
    )
    .join('\n\n')}\n`;

/** The one value that a block gives by a predicate, as it is typed. */
export function valueOf({ statements }: Block, predicate: string): string | undefined {
  const found = statements.find((one) => one.predicate === predicate);
  return found === undefined ? undefined : saidBy(found);
}

/** Whether a block says of its subject that it is of this class, such as `WorkPlan`. */
export const isOfType = (block: Block, type: string): boolean =>
  valueOf(block, 'a') === `p:${type}`;

/** Whether a text, which may have comments, holds a plan of this class. */
export const holdsPlanOf = (text: string, type: string): boolean =>
  blocksOf(withoutComments(text)).some((block) => isOfType(block, type));

/** The things that a statement leads to, as they are typed. A text leads to none, whatever it says. */
export function thingsIn(statement: Statement): readonly string[] {
  const said = saidBy(statement);
  return said.startsWith(':') ? said.split(',').map((value) => value.trim()) : [];
}
