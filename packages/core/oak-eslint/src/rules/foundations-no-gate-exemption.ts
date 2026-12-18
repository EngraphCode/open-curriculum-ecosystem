import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';

/**
 * A comment of Stryker's that takes mutants out of a run, or puts them back:
 * its own grammar, read at the head of a comment, with any space before it.
 */
const MUTATION_DIRECTIVE = /^\s*Stryker\s+(?:disable|restore)\b/u;

/**
 * A hint the coverage tool reads at the head of a comment, as it reads it:
 * `istanbul`, `c8`, `v8` or `node:coverage`, then `ignore` and what it ignores.
 */
const COVERAGE_HINT =
  /^\s*(?:istanbul|[cv]8|node:coverage)\s+ignore\s+(?:if|else|next|file)(?=\W|$)/u;

/**
 * A range of lines the coverage tool leaves out. It looks for this anywhere in a
 * line of the file, in a comment, a string or code alike, so it is sought in
 * every line.
 */
const COVERAGE_RANGE = /(?:istanbul|[cv]8|node:coverage)\s+ignore\s+(?:start|stop)(?=\W|$)/u;

/**
 * Where the coverage tool ends a line: at a line feed, with any carriage return
 * before it. ESLint's lines also end at a lone carriage return, U+2028 and
 * U+2029, so a hint is sought in the coverage tool's lines.
 */
const TOOL_LINE_BREAK = /\r?\n/u;

/** A comment's text without the star that opens a documentation comment. */
function bodyOf(value: string): string {
  return value.replace(/^\*/u, '');
}

/**
 * Refuses a comment that excuses a line from a gate of the foundations: a
 * directive of Stryker's, which keeps mutants out of the mutation run, and a hint
 * of the coverage tool, which keeps lines out of the coverage that must be whole.
 *
 * @remarks
 * Each grammar is as wide as the tool's own reading of it, or wider: Stryker reads
 * `disable` and `restore` at the head of a comment; the coverage tool reads `if`,
 * `else`, `next` and `file` at the head of a comment, and `start` and `stop`
 * anywhere in a line. A comment that mentions the tools in prose is lawful.
 */
export const foundationsNoGateExemptionRule: RuleWithReappraisingMessages<'exemptionRefused'> = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Refuse a comment that excuses a line of the capability foundations from mutation or coverage.',
    },
    schema: [],
    messages: {
      exemptionRefused: createMessage({
        prohibition:
          'foundations-no-gate-exemption: this line excuses code from mutation or from coverage, and every line of the foundations meets both gates whole.',
        reappraisal:
          'Remove it, and write the test that kills the mutant or reaches the line; code no test can reach is code no caller reaches, and is removed. How: packages/foundations/README.md#no-comment-excuses-a-line',
      }),
    },
  },
  create(context) {
    const { sourceCode } = context;
    return {
      Program() {
        const reported = new Set<number>();
        for (const comment of sourceCode.getAllComments()) {
          const body = bodyOf(comment.value);
          if (MUTATION_DIRECTIVE.test(body) || COVERAGE_HINT.test(body)) {
            reported.add(comment.loc.start.line);
            context.report({ loc: comment.loc, messageId: 'exemptionRefused' });
          }
        }
        let start = 0;
        for (const line of sourceCode.text.split(TOOL_LINE_BREAK)) {
          const loc = {
            start: sourceCode.getLocFromIndex(start),
            end: sourceCode.getLocFromIndex(start + line.length),
          };
          if (!reported.has(loc.start.line) && COVERAGE_RANGE.test(line)) {
            context.report({ loc, messageId: 'exemptionRefused' });
          }
          start += line.length + (sourceCode.text.startsWith('\r\n', start + line.length) ? 2 : 1);
        }
      },
    };
  },
};
