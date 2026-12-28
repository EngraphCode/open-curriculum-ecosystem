import type { Brief } from './brief.js';

export const question: Brief = {
  kind: 'question',
  many: 'questions',
  onRequest: true,
  is: 'A question is one thing that a person in the text, or its writer, asks and wants an answer to, or something done about.',
  rules: [
    'Say who asks, what they ask, and what they want done, where the text says so.',
    'A question that is a request in another form counts: "Should we not lock it?".',
    'A question without a question mark counts: "I wonder whether it is locked."',
    'A question that the writer asks only so as to answer it at once is none. A question that one person asks and another answers still counts.',
  ],
  example: {
    text: String.raw`"The owner on 3 May: \"Do we still need the old oven, or can it go before the summer?\""`,
    gives:
      '{"finding": "On 3 May the owner of the bakery asked whether the old oven is still needed or can go before the summer.", "limit": "none stated", "lead_in": "none", "quotes": ["Do we still need the old oven, or can it go before the summer?"]}',
  },
  nothing: {
    text: '"Why do we knead twice? Because the dough needs rest."',
    why: 'the text asks it only to answer it',
  },
};
