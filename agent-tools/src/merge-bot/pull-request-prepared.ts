import type { Result } from '@oaknational/result';

import type { GithubApiFetch } from './mint-installation-token.js';
import type { PullRequestOutcome } from './pull-request-report.js';
import type { BotIdentity } from './resolve-identity.js';

/**
 * What `merge-bot pull-request` settles before it mints a token: the verb's
 * write, or what stops the run. Shared by the front door
 * (`pull-request-cli.ts`) and the verbs that prepare their own write
 * (`pull-request-local-review.ts`).
 */

/** The verb's write, given the token minted for it. */
export type Write = (
  token: string,
  fetchImpl: GithubApiFetch,
) => Promise<Result<PullRequestOutcome, Error>>;

/** Everything settled before a token is minted: the identity and the write, or what stops the run. */
export type Prepared =
  | { readonly kind: 'ready'; readonly identity: BotIdentity; readonly write: Write }
  | { readonly kind: 'failed'; readonly exit: number; readonly message: string }
  | { readonly kind: 'refused'; readonly reason: string };
