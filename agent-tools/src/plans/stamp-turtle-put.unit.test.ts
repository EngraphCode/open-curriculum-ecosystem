/** Proves what is put into a text of Turtle, and that a text that would then say something else is refused. */

import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readTurtle } from './read-turtle.js';
import { putInText, type Given } from './stamp-turtle-put.js';
import { PLAN, PLAN_BASE, VERSION_BASE } from './vocabulary.js';

const PREFIXES = `@prefix : <${PLAN_BASE}> . @prefix p: <${PLAN}> . @prefix v: <${VERSION_BASE}> .\n`;

const GIVEN: Given = {
  plan: `${PLAN_BASE}one`,
  own: 'second',
  id: undefined,
  agreed: new Map([[`${PLAN_BASE}yes`, 'third']]),
};

const put = (text: string) =>
  putInText(PREFIXES + text, unwrap(readTurtle([{ path: '', text: PREFIXES + text }])), GIVEN);

describe('what is given to a plan in Turtle', () => {
  it('is put into the text, which is else as it was', () => {
    expect(
      put(':one a p:WorkPlan ; p:hasVersion v:first . # v:first\n:yes p:agreesTo v:new .'),
    ).toStrictEqual({
      ok: true,
      value: `${PREFIXES}:one a p:WorkPlan ; p:hasVersion v:second . # v:first\n:yes p:agreesTo v:third .`,
    });
  });

  it('is refused where the text would still say what it is to replace', () => {
    expect(put(':one a p:WorkPlan . :g { :one p:hasVersion v:first . }')).toMatchObject({
      ok: false,
      error: { name: 'no-place' },
    });
  });
});
