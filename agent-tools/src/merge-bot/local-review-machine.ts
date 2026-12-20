import { homedir } from 'node:os';

import { err, ok, type Result } from '@oaknational/result';

import { loadScopedContentBlocks } from '../hook-policy/policy-loader.js';
import { machineLocalPatternsOf, type MachineLocalPaths } from './local-review-privacy.js';

/**
 * The machine-local paths the `local-review` verb looks for in a report
 * (`local-review-privacy.ts`), composed at the command line: the home
 * directory (`os.homedir()` unless given), the checkout's root, and the
 * patterns of the repository's machine-local-path policy, read from
 * `.agent/hooks/policy.json` unless given. A policy that cannot be read, or
 * holds no such block, fails the verb: the check never passes on an empty
 * set of patterns.
 */

/** The patterns, read from the repository's hook policy. */
async function policyPatterns(): Promise<Result<readonly string[], Error>> {
  try {
    return machineLocalPatternsOf(await loadScopedContentBlocks());
  } catch (error) {
    return err(
      new Error(
        `cannot read the machine-local-path policy: ${error instanceof Error ? error.message : String(error)}`,
        { cause: error },
      ),
    );
  }
}

/** What the composition is given: each defaults to the machine's own. */
export interface MachineLocalSeams {
  readonly homeDirectory?: string;
  readonly checkoutRoot: string;
  readonly machineLocalPatternsImpl?: () => Promise<Result<readonly string[], Error>>;
}

/**
 * The machine-local paths, read when the verb needs them.
 *
 * @param seams - The home directory, the checkout's root and the patterns' reader.
 */
export function machineLocalPathsFor(
  seams: MachineLocalSeams,
): () => Promise<Result<MachineLocalPaths, Error>> {
  return async () => {
    const patterns = await (seams.machineLocalPatternsImpl ?? policyPatterns)();
    return patterns.ok
      ? ok({
          home: seams.homeDirectory ?? homedir(),
          checkoutRoot: seams.checkoutRoot,
          patterns: patterns.value,
        })
      : patterns;
  };
}
