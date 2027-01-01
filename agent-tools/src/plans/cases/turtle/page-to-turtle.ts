/**
 * The page of an invented plan of a case, written as Turtle: each field by its property, each part
 * by its address, the prose in entries and who gains as data.
 *
 * It judges nothing, so that a fault of the page is a fault of the Turtle too. What Turtle has no way
 * to say is named in `lost`, and a page that YAML cannot read is not converted.
 *
 * @packageDocumentation
 */

import { splitFile } from '@oaknational/graph-ingest/front-matter';
import { err, ok, type Result } from '@oaknational/result';
import { isMap, parseDocument } from 'yaml';

import { partAt, sayFields } from './say-fields.js';
import { sayPage } from './say-page.js';
import { topScope } from './turtle-names.js';
import { say, turtleOf, type Converting, type Writing } from './writing.js';

/** A page as Turtle. */
export interface AsTurtle {
  readonly text: string;
  /** What the page says and the Turtle does not, or says in another way. */
  readonly lost: readonly string[];
}

/** Write a page as Turtle, or say why it cannot be. */
export function pageToTurtle(text: string, converting: Converting): Result<AsTurtle, string> {
  const { isOpened, end, typed, page } = splitFile(text);
  if (!isOpened || end === -1) {
    return err('the page has no front matter');
  }
  const { contents, errors, warnings } = parseDocument(typed.join('\n'));
  if (errors.length > 0 || warnings.length > 0 || !isMap(contents)) {
    return err('YAML cannot read the front matter');
  }
  const plan = String(contents.get('id'));
  const writing: Writing = { ...converting, plan, said: new Map(), lost: new Set(), blanks: 0 };
  const own = partAt(contents, writing);
  const title = contents.get('title');
  say(writing, own, '', []);
  sayFields(writing, own, contents, topScope(converting.terms.context));
  sayPage(writing, own, page, typeof title === 'string' ? title : undefined);
  return ok({ text: turtleOf(writing), lost: [...writing.lost] });
}
