import type { Brief } from './brief.js';

export const harm: Brief = {
  kind: 'harm',
  many: 'harms',
  onRequest: false,
  is: 'A harm is one bad result that the text says has happened or would happen.',
  rules: [
    'Say what goes wrong, for whom or what, and what brings it about.',
    'Say whether it happened or could happen. If it happened, keep the date and what was learned.',
    'The words quoted must name the bad result. A duty or a ban by itself is no harm, even where you can think of what it prevents.',
  ],
  example: {
    text: '"In March two people fell because the floor was wet."',
    gives:
      '{"finding": "In March two people in the bakery fell because the floor was wet.", "limit": "none stated", "lead_in": "none", "quotes": ["In March two people fell because the floor was wet."]}',
  },
  nothing: { text: '"Never leave the knives out."', why: 'it does not say what would go wrong' },
};
