import { noAgentSubstrateAccessRule } from './no-agent-substrate-access.js';
import { ruleTester } from '../test-support/rule-tester.js';

// ESLint's file engine supplies ABSOLUTE physical paths in production, so the
// fixtures mirror that. A direct access is reported in product and test files
// alike; a path that only stands in the code is reported in product files.
const APP_TEST_FILE = '/repo/apps/oak-search-cli/src/lib/indexing/example.integration.test.ts';
const APP_PRODUCT_FILE = '/repo/apps/oak-search-cli/src/lib/indexing/loader.ts';
const APP_CONFIG_FILE = '/repo/apps/oak-search-cli/vitest.config.ts';
const SHARED_CONFIG_FILE = '/repo/packages/core/workspace-config/src/vitest.config.base.ts';
const AGENT_TOOLS_FILE = '/repo/agent-tools/src/repo-check/repo-check.ts';

ruleTester.run('no-agent-substrate-access', noAgentSubstrateAccessRule, {
  valid: [
    // A `.agent/` string asserted as data, not read — not flagged.
    {
      filename: APP_TEST_FILE,
      code: `expect(citation).toBe('.agent/rules/never-disable-checks.md');`,
    },
    // An fs read of a non-substrate path — the rule discriminates on the path,
    // not on "any fs read".
    {
      filename: APP_PRODUCT_FILE,
      code: `import { readFileSync } from 'node:fs';\nreadFileSync('fixtures/sample.json', 'utf8');`,
    },
    // A generic `.open()` on a non-fs receiver — not an fs read, so not flagged
    // (the discrimination half that pairs with the `fs.open` invalid case).
    {
      filename: APP_TEST_FILE,
      code: `window.open('.agent/rules/index.md');`,
    },
    // agent-tools (the sanctioned operator) reading the substrate — exempt.
    {
      filename: AGENT_TOOLS_FILE,
      code: `import { readFileSync } from 'node:fs';\nreadFileSync('.agent/state/collaboration/active-claims.json', 'utf8');`,
    },
    // agent-tools holding a substrate path — exempt.
    {
      filename: AGENT_TOOLS_FILE,
      code: `const CLAIMS = '.agent/state/collaboration/active-claims.json';`,
    },
    // A path given to a pure function in a test — a sample value.
    {
      filename: APP_TEST_FILE,
      code: `resolveLedgerPath('.agent/field-gap-ledger.json', '/repo/root');`,
    },
    // An ignore pattern in tool configuration.
    {
      filename: APP_CONFIG_FILE,
      code: `export default { exclude: ['../../.agent/reference/**'] };`,
    },
    // The same in a configuration base that others extend.
    {
      filename: SHARED_CONFIG_FILE,
      code: `export const exclude = ['../../.agent/reference/**'];`,
    },
    // Prose that names a substrate path: a message, a report's text, a comment.
    {
      filename: APP_PRODUCT_FILE,
      code: `throw new Error('Inject a fake instead. See .agent/directives/testing-strategy.md');`,
    },
    {
      filename: APP_PRODUCT_FILE,
      code: `import { writeFileSync } from 'node:fs';\nwriteFileSync('report.md', \`# Report\n\nSource for \${name}: .agent/plans/x.md\n\`);`,
    },
    {
      filename: APP_PRODUCT_FILE,
      code: `/** @see .agent/directives/testing-strategy.md */\nexport const limit = 1;`,
    },
    // A web address and a neighbouring folder name are not substrate paths.
    {
      filename: APP_PRODUCT_FILE,
      code: `const docs = 'https://example.com/blob/main/.agent/rules/index.md';`,
    },
    {
      filename: APP_PRODUCT_FILE,
      code: `const docs = 'http://localhost:3000/.agent/rules/index.md';`,
    },
    {
      filename: APP_PRODUCT_FILE,
      code: `const skills = '.agents/skills/index.md';`,
    },
  ],

  invalid: [
    // A default path held in a constant and read in another file.
    {
      filename: APP_PRODUCT_FILE,
      code: `import { join } from 'node:path';\nexport const DEFAULT_LEDGER = '.agent/plans/x/field-gap-ledger.json';\nexport const toLedger = (root, ledger = DEFAULT_LEDGER) => join(root, ledger);`,
      errors: [
        {
          messageId: 'agentSubstratePath',
          data: { path: '.agent/plans/x/field-gap-ledger.json' },
        },
      ],
    },
    // A path that is resolved, then written to.
    {
      filename: APP_PRODUCT_FILE,
      code: `const report = resolve(here, '../../../../.agent/evaluations/report.md');\nwriteFileSync(report, text);`,
      errors: [{ messageId: 'agentSubstratePath' }],
    },
    // The folder's name as one segment of a join.
    {
      filename: APP_PRODUCT_FILE,
      code: `const plans = join(root, '.agent', 'plans');`,
      errors: [{ messageId: 'agentSubstratePath' }],
    },
    // A path built by a template.
    {
      filename: APP_PRODUCT_FILE,
      code: 'const plan = `${root}/.agent/plans/${name}.md`;',
      errors: [{ messageId: 'agentSubstratePath' }],
    },
    // A direct read in a TEST file.
    {
      filename: APP_TEST_FILE,
      code: `import { readFileSync } from 'node:fs';\nreadFileSync('.agent/memory/active/distilled.md', 'utf8');`,
      errors: [{ messageId: 'agentSubstrateRead' }],
    },
    // An fs read of the substrate in PRODUCT code — fires (architectural, not
    // test-hygiene), via a bare named fs import.
    {
      filename: APP_PRODUCT_FILE,
      code: `import { readFileSync } from 'node:fs';\nreadFileSync('.agent/memory/active/distilled.md', 'utf8');`,
      errors: [{ messageId: 'agentSubstrateRead' }],
    },
    // `fs.open` of the substrate — fires via a member call on an fs binding.
    // Pairs with the `window.open` valid case: the fs binding decides, not the
    // generic method name.
    {
      filename: APP_PRODUCT_FILE,
      code: `import fs from 'node:fs';\nfs.open('.agent/state/socket', () => {});`,
      errors: [{ messageId: 'agentSubstrateRead' }],
    },
    // new URL into the substrate (the gap-ledger construction shape).
    {
      filename: APP_TEST_FILE,
      code: `const ledger = new URL('.agent/plans/x/field-gap-ledger.json', 'file:///repo/');`,
      errors: [{ messageId: 'agentSubstrateUrl' }],
    },
  ],
});
