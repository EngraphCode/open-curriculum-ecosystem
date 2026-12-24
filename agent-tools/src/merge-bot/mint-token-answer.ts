import { ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseWithSchema } from '../core/schema-parse.js';

/** GitHub's answer to a mint, read: the token, its expiry, and the repository it is for. */

const INSTALLATION_TOKEN_SCHEMA = z.object({
  token: z.string().min(1),
  expires_at: z.string().min(1),
});

/**
 * The one repository a token is for, by the name GitHub has for it, whichever
 * name the mint was asked by. The field was seen in a live answer on
 * 2026-12-23. Read apart from the token: a caller that needs the name stops
 * without it, and the others do not read it.
 */
const TOKEN_REPOSITORY_SCHEMA = z.object({
  repositories: z.tuple([z.object({ full_name: z.string().regex(/^[^/\s]+\/[^/\s]+$/u) })]),
});

/** What a mint's answer gives. */
export interface TokenAnswer {
  readonly token: string;
  readonly expiresAt: string;
  /** The token's one repository, `owner/name`, as GitHub names it now; absent where its answer does not say. */
  readonly repository?: string;
}

/** Read the answer; without a token and its expiry it is an error, without a repository it says none. */
export function readTokenAnswer(body: unknown): Result<TokenAnswer, Error> {
  const parsed = parseWithSchema({
    label: 'POST /app/installations/{id}/access_tokens',
    schema: INSTALLATION_TOKEN_SCHEMA,
    value: body,
  });
  if (!parsed.ok) {
    return parsed;
  }
  const { token, expires_at: expiresAt } = parsed.value;
  const named = TOKEN_REPOSITORY_SCHEMA.safeParse(body);
  return ok({
    token,
    expiresAt,
    ...(named.success ? { repository: named.data.repositories[0].full_name } : {}),
  });
}
