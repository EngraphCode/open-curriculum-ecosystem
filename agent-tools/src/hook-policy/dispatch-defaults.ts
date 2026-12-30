import { diskCheckoutHooks, type CheckoutHooks } from './checkout-hooks.js';
import { diskCloneBranches, type CloneBranches } from './clone-branches.js';
import { closedRepositoriesOf, type ClosedRepositories } from './closed-repositories.js';
import { POLICY_URL, REPO_ROOT } from './policy-loader.js';
import { loadPolicySnapshot, type PolicySnapshot } from './policy-snapshot.js';
import {
  diskPriorReadEdge,
  priorContentReader,
  REQUEST_READ_BUDGET,
} from './prior-content-read.js';
import { primaryCheckoutOf, type PrimaryCheckout } from './primary-checkout.js';
import { protectedFileTest, type FindProtected } from './protected-files.js';
import { otherRepositoryTest } from './repository-identity.js';
import type { RawBlockedPattern, ScopedContentBlockGroup } from './types.js';
import { diskTellOnce, type TellOnce } from './unjudged-kinds.js';

/**
 * What the PreToolUse dispatcher takes from the computer, each part of which a test or a
 * composition may give, and the real one that stands in where it is not given.
 *
 * @packageDocumentation
 */

/**
 * Minimal writable surface for the dispatcher's stdout/stderr seams —
 * structurally identical to the renderer's writer contract, declared here so
 * the generic dispatcher never imports a host-specific module.
 */
export interface HookOutputWriter {
  write(text: string): void;
}

/**
 * Injectable seams for the unified PreToolUse dispatcher (testing +
 * composition). Injected policy sections win over the snapshot; `loadSnapshot`
 * exists so tests can count loads and simulate failures.
 */
export interface RunPreToolUseDispatchOptions {
  readonly stdin?: AsyncIterable<string | Buffer>;
  readonly stdout?: HookOutputWriter;
  readonly stderr?: HookOutputWriter;
  readonly policyUrl?: URL;
  readonly bashPatterns?: readonly RawBlockedPattern[];
  readonly contentPatterns?: readonly string[];
  readonly scopedBlocks?: readonly ScopedContentBlockGroup[];
  readonly readPriorContent?: (filePath: string) => string | null;
  readonly isInOtherRepository?: (filePath: string) => boolean;
  readonly findProtected?: FindProtected;
  readonly primaryCheckout?: PrimaryCheckout;
  readonly closedRepositories?: ClosedRepositories;
  readonly tellOnce?: TellOnce;
  readonly checkoutHooks?: CheckoutHooks;
  readonly cloneBranches?: CloneBranches;
  readonly loadSnapshot?: (policyUrl: URL) => Promise<PolicySnapshot>;
}

/** The parts of the policy that only a caller gives; one that is not given is read from the policy file. */
type GivenSection = 'bashPatterns' | 'contentPatterns' | 'scopedBlocks';

/** Everything that the dispatcher works with. */
type DispatchSeams = Required<Omit<RunPreToolUseDispatchOptions, GivenSection>> & {
  readonly [Section in GivenSection]: RunPreToolUseDispatchOptions[Section] | undefined;
};

/** The process's own streams, where none are given. */
function streamDefaults(options: RunPreToolUseDispatchOptions) {
  return {
    stdin: options.stdin ?? process.stdin,
    stdout: options.stdout ?? process.stdout,
    stderr: options.stderr ?? process.stderr,
  };
}

/** Where the policy is read from, and what is told of it. */
function policyDefaults(options: RunPreToolUseDispatchOptions) {
  return {
    policyUrl: options.policyUrl ?? POLICY_URL,
    loadSnapshot: options.loadSnapshot ?? loadPolicySnapshot,
    tellOnce: options.tellOnce ?? diskTellOnce(REPO_ROOT),
  };
}

/** What the bash route asks about the clone and its checkouts, read from the disk where none is given. */
function checkoutDefaults(options: RunPreToolUseDispatchOptions) {
  return {
    primaryCheckout: options.primaryCheckout ?? primaryCheckoutOf(REPO_ROOT),
    closedRepositories: options.closedRepositories ?? closedRepositoriesOf(REPO_ROOT),
    checkoutHooks: options.checkoutHooks ?? diskCheckoutHooks(process.env),
    cloneBranches: options.cloneBranches ?? diskCloneBranches(REPO_ROOT, process.env),
  };
}

/**
 * Apply default seams so the orchestrator stays under the complexity cap.
 */
export function applyDispatchDefaults(options: RunPreToolUseDispatchOptions): DispatchSeams {
  return {
    ...streamDefaults(options),
    ...policyDefaults(options),
    ...checkoutDefaults(options),
    bashPatterns: options.bashPatterns,
    contentPatterns: options.contentPatterns,
    scopedBlocks: options.scopedBlocks,
    readPriorContent:
      options.readPriorContent ?? priorContentReader(diskPriorReadEdge, REQUEST_READ_BUDGET),
    isInOtherRepository: options.isInOtherRepository ?? otherRepositoryTest(REPO_ROOT),
    findProtected: options.findProtected ?? protectedFileTest(REPO_ROOT),
  };
}
