/** An invented register of one request, for a repository whose plans lie in `/plans`, and how its list is printed. */

/** What the human engineer of the example said. */
export const WORDS = 'Lend me a saw, "please"';

const REQUEST = '01900000-0000-7000-8000-000000000100';
const WORDING = '01900000-0000-7000-8000-000000000101';

/** The register, and the lists that name it. */
export const registerFiles = {
  '/.agent/plans/repositories.json': JSON.stringify({
    read_with: ['alpha', 'beta'],
    left_to_another_check: [],
    not_real: [],
    register_of_requests: 'asked/requests.json',
  }),
  '/asked/requests.json': JSON.stringify({
    stretches: [
      { source: 'letters', from: '2026-01-01', to: '2026-01-02', goneThrough: true },
      { source: 'visits', from: '2026-01-01T09:00:00Z', goneThrough: false },
    ],
    requirements: [
      {
        id: REQUEST,
        wordings: [{ id: WORDING, at: '2026-01-01T09:00:00Z', words: WORDS }],
        state: 'open',
      },
    ],
  }),
};

/** What the register holds and does not hold, and the three parts of its list. */
export const LISTED = [
  'The register of alpha holds 1. Nobody has gone through all of these messages, so a request in them may be missing:',
  '- visits, from 2026-01-01T09:00:00Z on',
  '',
  'Open, and no plan that was read names it, or only plans that were stopped or retired. A plan may still do it without saying so (1)',
  `- 2026-01-01T09:00:00Z: "${WORDS}" (${REQUEST})`,
  '',
  'Open, and a plan or a decision record names it. Each may do only a part of it, or leave it out: read its page (0)',
  'none',
  '',
  'Settled, or holds for all work (0)',
  'none',
].join('\n');
