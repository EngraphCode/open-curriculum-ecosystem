import type { Brief } from './brief.js';

export const moment: Brief = {
  kind: 'moment',
  many: 'moments',
  onRequest: false,
  is: 'A moment is one situation in which somebody needs what the text says: what they are about to do, have just seen, or are telling themselves.',
  rules: [
    'Begin the finding with "When you", and say after a colon what the text then asks for.',
    'The text itself must say when: do not turn each duty into a moment.',
    'Words that the text gives as an excuse are a moment: "When you tell yourself that ...".',
    'A list of signs or warning words is one moment for each entry that asks for something different. Otherwise it is one moment that names every entry.',
    'A situation in which the text does NOT apply is no moment.',
  ],
  example: {
    text: '"If the dough has not risen after an hour, check the yeast."',
    gives:
      '{"finding": "When you see that the dough has not risen after an hour: check the yeast.", "limit": "none stated", "lead_in": "none", "quotes": ["If the dough has not risen after an hour, check the yeast."]}',
  },
  nothing: { text: '"Always keep the floor clean."', why: 'it names no situation' },
};
