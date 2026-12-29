import type { Brief } from './brief.js';

export const idea: Brief = {
  kind: 'idea',
  many: 'ideas',
  onRequest: false,
  is: 'An idea is one general principle that the text argues for in at least one full sentence, and that would hold in other work too.',
  rules: [
    'The text must state it as general. Do not make one from a title, a label, a single case or an instruction.',
    'A sensible person could disagree with it. "Be careful" is no idea.',
    'Keep every number and every condition that the text gives it.',
  ],
  example: {
    text: '"A result is judged by what it is and never by how it was made, because a good method can be carried out badly."',
    gives:
      '{"finding": "A result is judged by what it is and never by how it was made, because a good method can be carried out badly.", "limit": "none stated", "lead_in": "none", "quotes": ["A result is judged by what it is and never by how it was made, because a good method can be carried out badly."]}',
  },
  nothing: { text: '"Taste first"', why: 'it is a label and argues for nothing' },
};
