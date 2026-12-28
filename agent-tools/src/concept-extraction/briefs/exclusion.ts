import type { Brief } from './brief.js';

export const exclusion: Brief = {
  kind: 'exclusion',
  many: 'exclusions',
  onRequest: false,
  is: 'An exclusion is one case in which the text says that it, or a part of it, does NOT apply, or that something usually forbidden is allowed.',
  rules: [
    'Say which rule does not apply, in which case, and what holds instead, where the text says so.',
    'Look for "unless", "except", "only", "outside", "does not apply", "is exempt", "not for", "need not" and "may still".',
    'Say who may grant the exception, where the text says so.',
    'A ban is no exclusion: it says what is forbidden, and not where a rule stops.',
  ],
  example: {
    text: '"Everybody wears a hat in the bakery. A visitor behind the glass is outside this rule."',
    gives:
      '{"finding": "The rule that everybody wears a hat in the bakery does not apply to a visitor behind the glass.", "limit": "only behind the glass", "lead_in": "none", "quotes": ["A visitor behind the glass is outside this rule."]}',
  },
  nothing: { text: '"Never bring a dog in."', why: 'it is a ban' },
};
