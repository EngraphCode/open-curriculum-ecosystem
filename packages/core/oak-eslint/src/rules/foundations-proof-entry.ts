import { createMessage, type RuleWithReappraisingMessages } from '../reappraising-message.js';

import { visitSpecifiers } from './foundations-specifiers.js';

/** A specifier into the top package's proof entries, or naming them alone. */
const INTO_A_PROOF_ENTRY = /^@oaknational\/foundations\/proofs(?:\/|$)/u;

/**
 * A file of the instrument that proves a capability. ESLint gives the absolute
 * path, so the folder is found as a segment of it, as `no-agent-substrate-access`
 * finds `agent-tools/`.
 */
const IN_THE_INSTRUMENT = /(?:^|\/)agent-tools\/src\/foundations-proof\//u;

/**
 * Refuses a specifier into the proof entries of the top package,
 * `@oaknational/foundations/proofs/<capability>`, in every file but those of
 * the instrument that proves a capability, `agent-tools/src/foundations-proof/`.
 * The proof entry is no public face: what it offers is for the instrument alone.
 */
export const foundationsProofEntryRule: RuleWithReappraisingMessages<'notTheInstrument'> = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Refuse an import of a capability proof entry outside agent-tools/src/foundations-proof/.',
    },
    schema: [],
    messages: {
      notTheInstrument: createMessage({
        prohibition:
          'foundations-proof-entry: {{specifier}} is the proof entry of a capability, and only the instrument in agent-tools/src/foundations-proof/ imports it.',
        reappraisal:
          'Import the capability by its public face, @oaknational/foundations/<face>; its proof is run by the instrument. How: packages/foundations/README.md#the-top-layer',
      }),
    },
  },
  create(context) {
    const file = (context.physicalFilename ?? context.filename).replaceAll('\\', '/');
    if (IN_THE_INSTRUMENT.test(file)) {
      return {};
    }
    return visitSpecifiers((node, specifier) => {
      if (INTO_A_PROOF_ENTRY.test(specifier)) {
        context.report({ node, messageId: 'notTheInstrument', data: { specifier } });
      }
    });
  },
};
