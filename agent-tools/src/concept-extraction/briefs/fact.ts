import type { Brief } from './brief.js';

export const fact: Brief = {
  kind: 'fact',
  many: 'facts',
  onRequest: false,
  is: 'A fact is one thing that the text says is true of a tool, a place, a service or another thing that people work with, whatever anybody does about it.',
  rules: [
    'Keep each command, path, setting and number exactly.',
    'A fact inside an instruction counts: give the fact and leave out the instruction.',
    'What the text says about how far it can be relied on is a fact too: what was not done, tested, observed or decided, what its evidence cannot show, how old it is, and who did or did not check it.',
    'What somebody must do, what is good or bad, and what the text is for are no facts.',
  ],
  example: {
    text: '"The left oven runs ten degrees hot when both are lit, so set it lower."',
    gives:
      '{"finding": "The left oven of the bakery runs ten degrees hot when both ovens are lit.", "limit": "only when both ovens are lit", "lead_in": "none", "quotes": ["The left oven runs ten degrees hot when both are lit, so set it lower."]}',
  },
  nothing: { text: '"Clean the left oven on Fridays."', why: 'it is a duty' },
};
