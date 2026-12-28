import type { Brief } from './brief.js';

export const wish: Brief = {
  kind: 'wish',
  many: 'wishes',
  onRequest: true,
  is: 'A wish is one thing that a person in the text, or its writer, wants, hopes for, misses, is unhappy with or says would be good, without ordering it.',
  rules: [
    'Say whose wish it is, what they want, and what they are unhappy with, where the text says so.',
    'A complaint is a wish for its opposite: give the complaint as it stands, and add no cure of your own.',
    'A wish about one occasion counts, and so does "it would be nice if", "I would like", "I expected" and "I keep having to".',
    'Advice that nobody gives as their own want, such as a manual’s recommendation, is no wish. What a letter’s writer or a named person says they want, or says would be good, counts, also when put as advice.',
  ],
  example: {
    text: String.raw`"The owner on 9 June: \"I keep having to ask who has the key. It would be nice to see that on the door.\""`,
    gives:
      '{"finding": "On 9 June the owner of the bakery said that they keep having to ask who has the key, and would like to see that on the door.", "limit": "none stated", "lead_in": "none", "quotes": ["I keep having to ask who has the key.", "It would be nice to see that on the door."]}',
  },
  nothing: { text: '"The key hangs by the door."', why: 'nobody wants anything' },
};
