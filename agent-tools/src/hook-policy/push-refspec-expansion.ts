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

/** Whether one simple command is a push whose source may be empty (`"$SRC:topic"`). */
export const pushesEmptySource: SegmentTest = pushes(mayHaveNoSource);

/** A word that gives a variable a value beginning with a colon. */
const COLON_VALUE = /^([A-Za-z_]\w*)=(:.*)$/su;

/** The variable a refspec begins with. */
const FIRST_VARIABLE = /^\$(?:(\w+)|\{(\w+)\})/u;

/**
 * The variables that the line gives a value beginning with a colon, each with whether any such
 * value goes on past the colon.
 */
function colonValues(segments: readonly (readonly ShellWord[])[]): ReadonlyMap<string, boolean> {
  const goesOn = new Map<string, boolean>();
  someCommand(segments, (words) => {
    for (const { text } of words) {
      const [, name, value] = COLON_VALUE.exec(text) ?? [];
      if (name !== undefined) {
        goesOn.set(name, goesOn.get(name) === true || value !== ':');
      }
    }
    // Nothing is judged here, so that every command is read.
    return false;
  });
  return goesOn;
}

/** Whether the line pushes a variable that it gives a deletion (`B=:topic; git push origin "$B"`). */
export function pushesVariableDeletion(segments: readonly (readonly ShellWord[])[]): boolean {
  const goesOn = colonValues(segments);
  const deletes: RefspecTest = (refspec) => {
    const [variable = '', plain, braced] = FIRST_VARIABLE.exec(refspec) ?? [];
    const given = goesOn.get(plain ?? braced ?? '');
    // A lone colon pushes the branches that match, and deletes none.
    return given !== undefined && (given || refspec !== variable);
  };
  return goesOn.size > 0 && someCommand(segments, pushes(deletes));
}
