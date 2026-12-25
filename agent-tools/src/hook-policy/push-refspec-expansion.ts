import { invocationMeeting } from './argument-matcher.js';
import { someCommand, type SegmentTest } from './argv-nested.js';
import type { ShellWord } from '../shell/shell-words.js';
import { findBacktickClose, findSubstitutionClose } from '../shell/substitution-bounds.js';

/**
 * Whether a push names a refspec that the shell may turn into a deletion. A
 * refspec with nothing before its colon deletes the remote ref after it.
 *
 * @packageDocumentation
 */

/** Judges one refspec by its text, in which the shell has expanded nothing. */
type RefspecTest = (refspec: string) => boolean;

/** Whether one simple command is a push with such a refspec. The first operand names the repository. */
function pushes(test: RefspecTest): SegmentTest {
  return invocationMeeting('git', ['push'], ({ operands }) => operands.slice(1).some(test));
}

/** One variable, with whatever its braces hold. */
const VARIABLE = /\$(?:\w+|[@*]|\{(?:[^{}]|\{[^{}]*\})*\})/uy;

/** A variable that stops the shell when it is empty, or has a written default. */
const NEVER_EMPTY = /^\$\{\w+:(?:\?|[-=][^$`}])/u;

/** The index past an expansion at `at` that may give no text; `null` where none stands there. */
function possiblyEmptyEnd(text: string, at: number): number | null {
  if (text.startsWith('$(', at)) {
    return findSubstitutionClose(text, at + 1) + 1;
  }
  if (text[at] === '`') {
    return findBacktickClose(text, at + 1) + 1;
  }
  VARIABLE.lastIndex = at;
  const variable = VARIABLE.exec(text)?.[0];
  return variable === undefined || NEVER_EMPTY.test(variable) ? null : at + variable.length;
}

/** Whether all that stands before the refspec's colon is expansions that may each be empty. */
function mayHaveNoSource(refspec: string): boolean {
  let at = 0;
  for (let end = possiblyEmptyEnd(refspec, 0); end !== null; end = possiblyEmptyEnd(refspec, at)) {
    at = end;
  }
  return at > 0 && /^:./su.test(refspec.slice(at));
}

/** A word that gives a variable a value. */
const ASSIGNMENT = /^([A-Za-z_]\w*)=(.*)$/su;

/** The variable a refspec begins with. */
const FIRST_VARIABLE = /^\$(?:(\w+)|\{(\w+)\})/u;

/** The name of the variable a refspec begins with; empty for none. */
function firstVariable(refspec: string): string {
  const [, plain, braced] = FIRST_VARIABLE.exec(refspec) ?? [];
  return plain ?? braced ?? '';
}

/** The variables that the line gives a value which passes the test. */
function variablesGiven(
  segments: readonly (readonly ShellWord[])[],
  test: (value: string) => boolean,
): ReadonlySet<string> {
  const names = new Set<string>();
  someCommand(segments, (words) => {
    for (const { text } of words) {
      const [, name, value] = ASSIGNMENT.exec(text) ?? [];
      if (name !== undefined && value !== undefined && test(value)) {
        names.add(name);
      }
    }
    // Nothing is judged here, so that every command is read.
    return false;
  });
  return names;
}

/**
 * Whether the line pushes a refspec whose source may be empty, written in place (`"$SRC:topic"`)
 * or held in a variable that the line gives it (`B="$SRC:topic"; git push origin "$B"`).
 */
export function pushesEmptySource(segments: readonly (readonly ShellWord[])[]): boolean {
  const holders = variablesGiven(segments, mayHaveNoSource);
  return someCommand(
    segments,
    pushes((refspec) => mayHaveNoSource(refspec) || holders.has(firstVariable(refspec))),
  );
}

/** A value that begins with a colon and goes on; what follows a separator there is the next command of a script. */
const DELETION = /^:[^\s;&|]/u;

/** Whether the line pushes a variable that it gives a deletion (`B=:topic; git push origin "$B"`). */
export function pushesVariableDeletion(segments: readonly (readonly ShellWord[])[]): boolean {
  const deletions = variablesGiven(segments, (value) => DELETION.test(value));
  const colons = variablesGiven(segments, (value) => value === ':');
  const deletes: RefspecTest = (refspec) => {
    const name = firstVariable(refspec);
    // A lone colon pushes the branches that match, and deletes none.
    return deletions.has(name) || (colons.has(name) && !/^\$(?:\w+|\{\w+\})$/u.test(refspec));
  };
  return someCommand(segments, pushes(deletes));
}
