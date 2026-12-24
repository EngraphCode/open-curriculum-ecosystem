/**
 * How long a sub-agent text is, and how long it may be. An agent pays to read its definition
 * each time it is started, and the texts that definitions share are copied into them whole, so
 * each kind of text has a limit in characters.
 *
 * Counted is the text without its front matter; marker lines and copied texts count. A
 * perspective or another component over its limit is refused. A definition over its limit is
 * not: its size is given beside the limit.
 *
 * @packageDocumentation
 */

import { FRONTMATTER_FENCE_LINE } from '../../rule-declarations/frontmatter-lines.js';

const DEFINITIONS = '.agent/sub-agents/templates/';
const COMPONENTS = '.agent/sub-agents/components/';
const PERSPECTIVES = `${COMPONENTS}perspectives/`;

const DEFINITION_LIMIT = 16_000;
const PERSPECTIVE_LIMIT = 4000;
const COMPONENT_LIMIT = 1000;

/** One text's size beside its limit, in characters. */
export interface SubagentTextSize {
  readonly size: number;
  readonly limit: number;
  /** Why the text is refused; absent where it is not. */
  readonly refusal?: string;
}

const withoutFrontmatter = (text: string): string => {
  const lines = text.split('\n');
  const closing =
    lines[0] === FRONTMATTER_FENCE_LINE ? lines.indexOf(FRONTMATTER_FENCE_LINE, 1) : -1;
  return lines.slice(closing + 1).join('\n');
};

/** The limit of the text at a path, or `undefined` for a text that is not measured. */
const limitOf = (path: string): number | undefined => {
  if (path.startsWith(DEFINITIONS)) {
    return DEFINITION_LIMIT;
  }
  if (!path.startsWith(COMPONENTS) || path.endsWith('/README.md')) {
    return undefined;
  }
  return path.startsWith(PERSPECTIVES) ? PERSPECTIVE_LIMIT : COMPONENT_LIMIT;
};

/**
 * Measure one sub-agent text against the limit of its kind.
 *
 * @param path - The file's path from the repository root, with `/` between its parts.
 * @param text - The file's whole text.
 * @returns The size and the limit, with a refusal for a component over its limit; or
 *   `undefined` for a file that is neither a definition nor a component, such as a `README.md`
 *   that lists components.
 */
export const measureSubagentText = (path: string, text: string): SubagentTextSize | undefined => {
  const limit = limitOf(path);
  if (limit === undefined) {
    return undefined;
  }
  const { length: size } = withoutFrontmatter(text);
  if (size <= limit || path.startsWith(DEFINITIONS)) {
    return { size, limit };
  }
  return {
    size,
    limit,
    refusal: `${path}: is ${size} characters long without its front matter, and may have ${limit}`,
  };
};
