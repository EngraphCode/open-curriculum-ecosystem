/**
 * From the YAML of the front matter to the one map that holds its fields.
 *
 * YAML quotes whole lines of the source in its own messages. None is passed on,
 * because a message is printed where the file itself may not be shown.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { isMap, LineCounter, parseDocument, type YAMLError, type YAMLMap } from 'yaml';

import type { PlanFault } from './types.js';
import { markBefore } from './yaml-losses.js';

const QUOTES_HELP =
  'A text goes in quotes when it holds a colon and a space, or starts with a quote, a bracket or a mark such as @, * or a backtick.';
/** The faults of YAML that quotes do not mend. */
const INDENT_FAULTS: ReadonlySet<string> = new Set(['TAB_AS_INDENT', 'BAD_INDENT']);
/** What YAML calls a second set of fields. */
const SECOND_FIELDS = 'MULTIPLE_DOCS';

/** The line of the file that an offset of the YAML is on, counted from 1. */
type LineOf = (offset: number) => number;

/** The map of the fields, and the lines that its parts are on. */
interface Root {
  readonly root: YAMLMap;
  readonly lineOf: LineOf;
}

/** Read the lines between the two marks, or say why they are no fields. */
export function readRoot(yaml: string): Result<Root, readonly PlanFault[]> {
  const lineCounter = new LineCounter();
  // The first line of the YAML is the second of the file.
  const lineOf: LineOf = (offset) => lineCounter.linePos(offset).line + 1;
  // A repeated key is found by the walk, which can name it.
  const document = parseDocument(yaml, { lineCounter, prettyErrors: false, uniqueKeys: false });
  const problem = document.errors[0] ?? document.warnings[0];
  if (problem !== undefined) {
    const message = unreadable(problem, yaml, lineOf);
    return err([{ name: 'bad-front-matter', message, cause: problem }]);
  }
  const root = rootMap(document.contents, lineOf);
  return root.ok ? ok({ root: root.value, lineOf }) : root;
}

/** The fields of the file, where they are written as fields. */
function rootMap(contents: unknown, lineOf: LineOf): Result<YAMLMap, readonly PlanFault[]> {
  if (contents === null) {
    return err([{ name: 'no-front-matter', message: 'The front matter holds no field.' }]);
  }
  if (!isMap(contents)) {
    const message = 'The front matter must be fields, each a key and its value.';
    return err([{ name: 'bad-front-matter', message }]);
  }
  if (contents.flow === true) {
    const line = lineOf(contents.range?.[0] ?? 0);
    const message = `Line ${line}: the front matter opens with a curly bracket. Write each field on a line of its own, with no brackets round them.`;
    return err([{ name: 'bad-front-matter', message }]);
  }
  return ok(contents);
}

/** Say where YAML cannot be read, and how to mend it. */
function unreadable({ code, pos }: YAMLError, yaml: string, lineOf: LineOf): string {
  if (code === SECOND_FIELDS) {
    const line = lineOf(markBefore(yaml, pos[0]) ?? pos[0]);
    return `Line ${line}: a line that starts with three dots or three dashes ends the fields here, and those after it would be lost. Take that line out, so that all the fields stand together.`;
  }
  const help = INDENT_FAULTS.has(code) ? '' : ` ${QUOTES_HELP}`;
  return `Line ${lineOf(pos[0])}: the YAML cannot be read (${code}).${help}`;
}
