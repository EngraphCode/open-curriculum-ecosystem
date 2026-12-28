import type { Brief } from './brief.js';

export const decision: Brief = {
  kind: 'decision',
  many: 'decisions',
  onRequest: false,
  is: 'A decision is one thing that the text says a named person, or a person in a named role, decided, asked for, limited, allowed or corrected.',
  rules: [
    'Say who decided, what, and the date, and whether the text quotes their words or reports them.',
    'Give only what is theirs, and not what the text adds to it or concludes from it.',
    'A rule that names nobody as its source is no decision. Neither is a question, or a choice left for later.',
  ],
  extra: [
    'changed_later',
    'what other words in this text say that changes, narrows or replaces this decision, with the date; or "nothing in this text"',
  ],
  example: {
    text: String.raw`"The owner on 3 May: \"No nuts in this kitchen.\"" and further on "Since 9 June she allows almonds."`,
    gives: String.raw`{"finding": "On 3 May the owner decided, in quoted words, that no nuts may be in the kitchen, except almonds since 9 June.", "limit": "except almonds, since 9 June", "lead_in": "none", "quotes": ["The owner on 3 May: \"No nuts in this kitchen.\"", "Since 9 June she allows almonds."], "changed_later": "Since 9 June she allows almonds."}`,
  },
  nothing: {
    text: '"Ask the owner before you buy an oven."',
    why: 'nobody has decided anything yet',
  },
};
