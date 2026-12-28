import type { Brief } from './brief.js';

export const duty: Brief = {
  kind: 'duty',
  many: 'duties',
  onRequest: false,
  is: 'A duty is one thing that the text says somebody must do, must not do, should do or may do.',
  rules: [
    'Say who must do it, what, and when, where the text says so.',
    'Keep the strength: "must", "should" and "may" are different duties.',
    'Where the text gives the reason, or a test for whether the duty applies, keep it in the finding.',
    'Two duties are two where a person could keep one and break the other.',
    'A duty that is told inside an example or a story counts.',
  ],
  extra: [
    'applies_when',
    'the situation in which the duty comes into play, as somebody would notice it; or "always"',
  ],
  example: {
    text: '"## On feast days" and "Once a loaf is in, keep the oven shut for ten minutes, unless it smokes."',
    gives:
      '{"finding": "On feast days a baker must keep the oven shut for ten minutes once a loaf is in it, unless the oven smokes.", "limit": "unless the oven smokes", "lead_in": "## On feast days", "quotes": ["Once a loaf is in, keep the oven shut for ten minutes, unless it smokes."], "applies_when": "a loaf goes into the oven on a feast day"}',
  },
  nothing: {
    text: '"The last baker once found the flour damp."',
    why: 'it asks nothing of anybody',
  },
};
