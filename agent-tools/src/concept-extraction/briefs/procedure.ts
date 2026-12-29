import type { Brief } from './brief.js';

export const procedure: Brief = {
  kind: 'procedure',
  many: 'procedures',
  onRequest: false,
  is: 'A procedure is two or more steps that the text says to take in an order, to reach one result.',
  rules: [
    'Give each procedure once and whole: every step, in the order of the text, with its commands, numbers and checks.',
    'The finding says what the procedure is for and when it is used.',
    'Steps count when they stand in one sentence too: "first ... then ... only then ...".',
    'What must be true before a step, and what stops the procedure, belong to the step.',
    'Where the section begins or ends in the middle of a procedure, give the steps that are there and say so in the finding.',
  ],
  extra: ['steps', 'a list with one entry for each step, in order, each understood by itself'],
  example: {
    text: '"To light the oven, first open the flue. Then light the gas, and only when it burns blue close the door."',
    gives:
      '{"finding": "How to light the bakery oven.", "limit": "none stated", "lead_in": "none", "quotes": ["To light the oven, first open the flue.", "Then light the gas, and only when it burns blue close the door."], "steps": ["Open the flue of the oven.", "Light the gas.", "Close the oven door, only when the gas burns blue."]}',
  },
  nothing: {
    text: '"Keep flour, salt and yeast dry."',
    why: 'a list with no order is no procedure',
  },
};
