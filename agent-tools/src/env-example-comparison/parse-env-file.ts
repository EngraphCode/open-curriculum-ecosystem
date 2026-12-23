/**
 * Reads an env file into its variable names, and drops every value and comment as it is read.
 *
 * @remarks
 * No value reaches the result, so nothing built from it can show one. A line that is not a name, a
 * comment or a blank is kept as its number alone.
 */

/** A variable's name, and where the file holds it. */
export interface EnvName {
  readonly name: string;
  readonly line: number;
  /** The title of the section the name sits in: a comment between two rules of `=` or `-`. */
  readonly section: string;
  /** False for a commented-out assignment, `# NAME=...`. */
  readonly set: boolean;
}

/** What an env file holds once its values and comments are dropped. */
export interface EnvOutline {
  readonly names: readonly EnvName[];
  /** Lines that could not be read, by number. */
  readonly unread: readonly number[];
  /**
   * The line of a value whose opening quote never closes, or closes on a later line with more text
   * after it, as when the next quoted value closes it; nothing after it was read.
   */
  readonly stoppedAt: number | undefined;
}

/** The section of a name that comes before any section title. */
export const NO_SECTION = 'the top of the file';

const ASSIGNMENT = /^\s*(?:export\s+)?([A-Za-z_][\w.-]*)\s*(?:=|:\s)\s*/;
const COMMENTED_ASSIGNMENT = /^\s*#\s*(?:export\s+)?([A-Za-z_][\w.-]*)\s*=/;
const COMMENT_OR_BLANK = /^\s*(?:#|$)/;
const RULE_LINE = /^\s*#\s*[-=]{4,}\s*$/;
const QUOTES: readonly string[] = ['"', "'", '`'];

/** What `text` holds after the closing `quote`, not counting one a backslash escapes. */
function afterClose(text: string, quote: string): string | undefined {
  const [, ...rest] = text.replaceAll(/\\./g, '').split(quote);
  return rest.length === 0 ? undefined : rest.join(quote);
}

/** The last line of the assignment at `start`; `start` for any other line, -1 if its end is lost. */
function lastLineAt(lines: readonly string[], start: number): number {
  const text = lines[start] ?? '';
  const value = ASSIGNMENT.test(text) ? text.replace(ASSIGNMENT, '') : '';
  const quote = QUOTES.find((mark) => value.startsWith(mark));
  if (quote === undefined || afterClose(value.slice(1), quote) !== undefined) {
    return start;
  }
  const end = lines.findIndex(
    (line, index) => index > start && afterClose(line, quote) !== undefined,
  );
  return COMMENT_OR_BLANK.test(afterClose(lines[end] ?? '', quote) ?? '') ? end : -1;
}

/** The name that `text` assigns, or has commented out. */
function nameIn(text: string): Pick<EnvName, 'name' | 'set'> | undefined {
  const assigned = ASSIGNMENT.exec(text)?.[1];
  const name = assigned ?? COMMENTED_ASSIGNMENT.exec(text)?.[1];
  return name === undefined ? undefined : { name, set: assigned !== undefined };
}

/** The section title at `index`, if that line is a comment between two rules. */
function titleAt(lines: readonly string[], index: number): string | undefined {
  const [before = '', text = '', after = ''] = [lines[index - 1], lines[index], lines[index + 1]];
  return RULE_LINE.test(before) && RULE_LINE.test(after) && text.startsWith('# ')
    ? text.slice(2).trim()
    : undefined;
}

/**
 * The names and unreadable lines of an env file.
 *
 * @param text - The file's text
 * @returns The outline, which holds no value
 */
export function parseEnvFile(text: string): EnvOutline {
  const lines = text.split(/\r\n|\n|\r/);
  const names: EnvName[] = [];
  const unread: number[] = [];
  let section = NO_SECTION;
  let index = 0;
  while (index < lines.length) {
    const content = lines[index] ?? '';
    const found = nameIn(content);
    section = titleAt(lines, index) ?? section;
    if (found !== undefined) {
      names.push({ ...found, line: index + 1, section });
    } else if (!COMMENT_OR_BLANK.test(content)) {
      unread.push(index + 1);
    }
    const last = lastLineAt(lines, index);
    if (last === -1) {
      return { names, unread, stoppedAt: index + 1 };
    }
    index = last + 1;
  }
  return { names, unread, stoppedAt: undefined };
}
