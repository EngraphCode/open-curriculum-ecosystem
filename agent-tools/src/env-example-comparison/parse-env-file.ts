/**
 * Reads an env file into names and comments, and drops every value as it is read.
 *
 * @remarks
 * No value reaches the result, so nothing built from it can show one. A line that is not a name, a
 * comment or a blank is kept as its line number alone.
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

/** A comment's text without its `#`, and its line. */
export interface EnvComment {
  readonly text: string;
  readonly line: number;
}

/** What an env file holds once its values are dropped. */
export interface EnvOutline {
  readonly names: readonly EnvName[];
  readonly comments: readonly EnvComment[];
  /** Lines that could not be read, by number. */
  readonly unread: readonly number[];
  /** The line of a value whose opening quote never closes; nothing after it was read. */
  readonly stoppedAt: number | undefined;
}

/** The section of a name that comes before any section title. */
export const NO_SECTION = 'the top of the file';

const ASSIGNMENT = /^\s*(?:export\s+)?([A-Za-z_][\w.-]*)\s*(?:=|:\s)\s*/;
const COMMENTED_ASSIGNMENT = /^\s*#\s*(?:export\s+)?([A-Za-z_][\w.-]*)\s*=/;
const RULE_LINE = /^\s*#\s*[-=]{4,}\s*$/;
const QUOTES: readonly string[] = ['"', "'", '`'];

/** Whether `text` holds the closing `quote`, not counting one a backslash escapes. */
function closes(text: string, quote: string): boolean {
  return text.replaceAll(/\\./g, '').includes(quote);
}

/** The quote a value opens and does not close on its own line. */
function openQuote(value: string): string | undefined {
  const quote = QUOTES.find((mark) => value.startsWith(mark));
  return quote === undefined || closes(value.slice(1), quote) ? undefined : quote;
}

/** The index of the last line of the value that starts at `start`, or undefined if it never ends. */
function lastLineOfValue(
  lines: readonly string[],
  start: number,
  value: string,
): number | undefined {
  const quote = openQuote(value);
  if (quote === undefined) {
    return start;
  }
  const end = lines.findIndex((line, index) => index > start && closes(line, quote));
  return end === -1 ? undefined : end;
}

/** Collects the outline of one file, line by line. */
class OutlineReader {
  private readonly names: EnvName[] = [];
  private readonly comments: EnvComment[] = [];
  private readonly unread: number[] = [];
  private section = NO_SECTION;

  private readonly lines: readonly string[];

  constructor(lines: readonly string[]) {
    this.lines = lines;
  }

  /** Reads the line at `index`; returns the last line it covers, or undefined to stop. */
  read(index: number): number | undefined {
    const text = this.lines[index] ?? '';
    if (text.trim() === '') {
      return index;
    }
    if (text.trimStart().startsWith('#')) {
      this.readComment(text, index);
      return index;
    }
    return this.readAssignment(text, index);
  }

  /** What has been read so far. */
  outline(): Omit<EnvOutline, 'stoppedAt'> {
    return { names: this.names, comments: this.comments, unread: this.unread };
  }

  private readComment(text: string, index: number): void {
    const name = COMMENTED_ASSIGNMENT.exec(text)?.[1];
    if (name !== undefined) {
      this.names.push({ name, line: index + 1, section: this.section, set: false });
      return;
    }
    const comment = text.trim().replace(/^#+\s*/, '');
    if (comment === '' || RULE_LINE.test(text)) {
      return;
    }
    if (this.isRule(index - 1) && this.isRule(index + 1)) {
      this.section = comment;
    }
    this.comments.push({ text: comment, line: index + 1 });
  }

  private readAssignment(text: string, index: number): number | undefined {
    const match = ASSIGNMENT.exec(text);
    if (match?.[1] === undefined) {
      this.unread.push(index + 1);
      return index;
    }
    this.names.push({ name: match[1], line: index + 1, section: this.section, set: true });
    return lastLineOfValue(this.lines, index, text.slice(match[0].length));
  }

  private isRule(index: number): boolean {
    return RULE_LINE.test(this.lines[index] ?? '');
  }
}

/**
 * The names, comments and unreadable lines of an env file.
 *
 * @param text - The file's text
 * @returns The outline, which holds no value
 */
export function parseEnvFile(text: string): EnvOutline {
  const lines = text.split(/\r?\n/);
  const reader = new OutlineReader(lines);
  let index = 0;
  while (index < lines.length) {
    const last = reader.read(index);
    if (last === undefined) {
      return { ...reader.outline(), stoppedAt: index + 1 };
    }
    index = last + 1;
  }
  return { ...reader.outline(), stoppedAt: undefined };
}
