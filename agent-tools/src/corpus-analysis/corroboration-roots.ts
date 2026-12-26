/**
 * The homes a corroboration claim may name: the meta prompt asks for paths under these
 * roots, and the post-run check counts a claim only as a regular file under one of them, so
 * the prompt and the check read one list. A leaf module with no imports, because the meta workflow bundles it
 * into a sandbox that carries no dependencies.
 */
export const CORROBORATION_ROOTS = [
  '.agent/memory/active/patterns/',
  '.agent/skills/',
  '.agent/reference/',
  '.agent/sub-agents/',
  'docs/',
] as const;
