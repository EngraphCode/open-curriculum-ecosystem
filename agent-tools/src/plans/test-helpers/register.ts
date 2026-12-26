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
    requirements: [
      {
        id: REQUEST,
        wordings: [{ id: WORDING, at: '2026-01-01T09:00:00Z', words: WORDS }],
        state: 'open',
      },
    ],
  }),
};

/** The three parts of the list of that register. */
export const LISTED = [
  'Open, and no plan takes it (1)',
  `- 2026-01-01T09:00:00Z: "${WORDS}" (${REQUEST})`,
  '',
  'Open, and a plan takes it (0)',
  'none',
  '',
  'Settled, or holds for all work (0)',
  'none',
].join('\n');
