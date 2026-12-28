import type { Brief } from './brief.js';

export const wish: Brief = {
  kind: 'wish',
  many: 'wishes',
  letter: 'W',
  is: 'A wish is one thing that a person in the text wants, hopes for, misses, is unhappy with or says would be good, without ordering it.',
  rules: [
    'Say whose wish it is, what they want, and what they are unhappy with, where the text says so.',
    'A complaint is a wish for its opposite: give the complaint as it stands, and add no cure of your own.',
    'A single case counts, and so does "it would be nice if", "I would like", "I expected" and "I keep having to".',
    'What an agent or the text itself recommends is no wish of a person.',
  ],
  example: {
    text: String.raw`"The owner on 9 June: \"I keep having to ask who has the key. It would be nice to see that on the door.\""`,
    gives:
      '{"finding": "On 9 June the owner of the bakery said that she keeps having to ask who has the key, and would like to see that on the door.", "limit": "none stated", "lead_in": "none", "quotes": ["I keep having to ask who has the key.", "It would be nice to see that on the door."]}',
  },
  nothing: { text: '"The key hangs by the door."', why: 'nobody wants anything' },
};
