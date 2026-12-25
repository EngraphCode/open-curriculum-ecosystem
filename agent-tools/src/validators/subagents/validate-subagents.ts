#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';

import { parse as parseYaml } from 'yaml';

import { resolveRepoRoot } from '../../core/repo-root.js';
import type { TextFile } from '../../plans/file-system.js';
import { readSubagentDeclaration } from '../../subagent-declarations/read-subagent-declaration.js';

import {
  type AgentDefinition,
  getAgentDefinitionListingIssues,
} from './agent-definition-listings.js';

import { getAgentFileKindIssues } from './agent-file-kinds.js';
import { frontmatterName, validateFrontmatter } from './frontmatter-schema.js';
import { getRoleListIssues } from './role-lists.js';
import { measureSubagentText } from './subagent-size-limits.js';
import {
  CODEX_CONFIG_PATH,
  type CodexRegistration,
  getCodexAdapterValidation,
  getCodexRegistrationValidation,
  parseCodexRegistrations,
} from './validate-subagents-helpers.js';

const repoRoot = resolveRepoRoot(import.meta.url);

const CLAUDE_WRAPPER_DIR = '.claude/agents';
const CODEX_ADAPTER_DIR = '.codex/agents';
const TEMPLATE_DIR = '.agent/sub-agents/templates';
const COMPONENTS_DIR = '.agent/sub-agents/components';
const SUBAGENT_README_PATH = '.agent/sub-agents/README.md';
const ROLES_PATH = '.agent/sub-agents/roles.md';
const ROLES_ONTOLOGY_PATH = '.agent/ontologies/usage-events/roles.ttl';
const AGENT_FILES_ONTOLOGY_PATH = '.agent/ontologies/agent-files/agent-files.ttl';
const EXECUTIVE_CATALOGUE_PATH = '.agent/memory/executive/invoke-code-experts.md';

/** Read a file relative to the repo root as a UTF-8 string. */
async function readText(relPath: string): Promise<string> {
  const filePath = path.join(repoRoot, relPath);
  return fs.readFile(filePath, 'utf8');
}

/** Read a file relative to the repo root, with its path beside its text. */
async function readTextFile(relPath: string): Promise<TextFile> {
  return { path: relPath, text: await readText(relPath) };
}

/** Check whether a file relative to the repo root exists. */
async function exists(relPath: string): Promise<boolean> {
  try {
    await fs.access(path.join(repoRoot, relPath));
    return true;
  } catch {
    return false;
  }
}

/** Extract the YAML frontmatter block content from a markdown file. */
function extractFrontmatter(content: string): string | null {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content);
  return match?.[1] ?? null;
}

/** Validate one Markdown wrapper's frontmatter (schema + name-matches-filename). */
function collectWrapperIssues(wrapperFile: string, content: string): string[] {
  const block = extractFrontmatter(content);
  if (block === null) {
    return [`${wrapperFile}: missing YAML frontmatter block`];
  }
  let frontmatter: unknown;
  try {
    frontmatter = parseYaml(block);
  } catch {
    return [`${wrapperFile}: unparsable YAML frontmatter block`];
  }
  const issues = validateFrontmatter(wrapperFile, frontmatter);
  const declaredName = frontmatterName(frontmatter);
  const wrapperBasename = path.basename(wrapperFile, '.md');
  if (declaredName !== null && declaredName !== wrapperBasename) {
    issues.push(
      `${wrapperFile}: frontmatter name "${declaredName}" must match filename "${wrapperBasename}"`,
    );
  }
  return issues;
}

/** List markdown files in a directory relative to the repo root. */
async function listMarkdownFiles(relDir: string): Promise<string[]> {
  return listFiles(relDir, '.md');
}

/** List files with a given extension in a directory relative to the repo root. */
async function listFiles(relDir: string, extension: string): Promise<string[]> {
  const absDir = path.join(repoRoot, relDir);
  const entries = await fs.readdir(absDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(extension))
    .map((entry) => `${relDir}/${entry.name}`)
    .toSorted((a, b) => a.localeCompare(b));
}

/** List the markdown files in every folder under a directory relative to the repo root. */
async function listMarkdownFilesInFolders(relDir: string): Promise<string[]> {
  const entries = await fs.readdir(path.join(repoRoot, relDir), { recursive: true });
  return entries
    .filter((entry) => entry.endsWith('.md'))
    .map((entry) => `${relDir}/${entry.replaceAll(path.sep, '/')}`)
    .toSorted((a, b) => a.localeCompare(b));
}

const issues: string[] = [];

function addIssue(message: string): void {
  issues.push(message);
}

const claudeWrapperFiles = await listMarkdownFiles(CLAUDE_WRAPPER_DIR);
const codexAdapterFiles = await listFiles(CODEX_ADAPTER_DIR, '.toml');
const templateFiles = await listMarkdownFiles(TEMPLATE_DIR);
const codexRegistrationsByName = new Map<string, CodexRegistration>();

for (const wrapperFile of claudeWrapperFiles) {
  const content = await readText(wrapperFile);
  for (const issue of collectWrapperIssues(wrapperFile, content)) {
    addIssue(issue);
  }
}

if (await exists(CODEX_CONFIG_PATH)) {
  const codexRegistrations = parseCodexRegistrations(await readText(CODEX_CONFIG_PATH));
  const { issues: registrationIssues, registrationsByName: resolvedRegistrationsByName } =
    getCodexRegistrationValidation({
      registrations: codexRegistrations,
      configPath: CODEX_CONFIG_PATH,
      fileExists: (relPath: string) => codexAdapterFiles.includes(relPath),
    });
  for (const issue of registrationIssues) {
    addIssue(issue);
  }
  for (const [agentName, registration] of resolvedRegistrationsByName.entries()) {
    codexRegistrationsByName.set(agentName, registration);
  }
} else {
  addIssue(`Missing Codex project-agent registry: ${CODEX_CONFIG_PATH}`);
}

for (const codexAdapterFile of codexAdapterFiles) {
  const content = await readText(codexAdapterFile);
  const adapterBasename = path.basename(codexAdapterFile, '.toml');
  const registeredAgent = codexRegistrationsByName.get(adapterBasename) ?? null;
  const { issues: codexAdapterIssues, canonicalPaths } = getCodexAdapterValidation({
    codexAdapterFile,
    content,
    registeredAgent,
    templateDir: TEMPLATE_DIR,
  });
  for (const issue of codexAdapterIssues) {
    addIssue(issue);
  }
  for (const canonicalPath of canonicalPaths) {
    if (!(await exists(canonicalPath))) {
      addIssue(`${codexAdapterFile}: referenced canonical file does not exist (${canonicalPath})`);
    }
  }
}

const agentDefinitions: AgentDefinition[] = [];

for (const templateFile of templateFiles) {
  const content = await readText(templateFile);
  const templateName = path.basename(templateFile, '.md');
  const head = readSubagentDeclaration(templateName, content);
  if (head.ok) {
    const variants =
      head.value.kind === 'declared' && head.value.declaration.kind === 'fan-out'
        ? head.value.declaration.variants.map((variant) => variant.name)
        : [];
    agentDefinitions.push({ name: templateName, variants });
  } else {
    addIssue(`${templateFile}: ${head.error}`);
  }
}

const componentFiles = await listMarkdownFilesInFolders(COMPONENTS_DIR);

for (const file of [...templateFiles, ...componentFiles]) {
  const measured = measureSubagentText(file, await readText(file));
  if (measured?.refusal !== undefined) {
    addIssue(measured.refusal);
  }
  if (measured !== undefined && templateFiles.includes(file)) {
    process.stdout.write(
      `${path.basename(file, '.md')}: ${measured.size} characters, limit ${measured.limit}\n`,
    );
  }
}

for (const issue of getAgentDefinitionListingIssues({
  definitions: agentDefinitions,
  readme: await readText(SUBAGENT_README_PATH),
  catalogue: await readText(EXECUTIVE_CATALOGUE_PATH),
})) {
  addIssue(issue);
}

const forPrograms = await readTextFile(ROLES_ONTOLOGY_PATH);
const register = await readTextFile(SUBAGENT_README_PATH);

for (const issue of getRoleListIssues({
  definitions: agentDefinitions,
  forPeople: await readTextFile(ROLES_PATH),
  forPrograms,
  register,
})) {
  addIssue(issue);
}

for (const issue of getAgentFileKindIssues({
  templates: await Promise.all(templateFiles.map(readTextFile)),
  components: await Promise.all(componentFiles.map(readTextFile)),
  terms: await readTextFile(AGENT_FILES_ONTOLOGY_PATH),
  forPrograms,
  register,
})) {
  addIssue(issue);
}

if (issues.length > 0) {
  process.stderr.write(
    `Sub-agent standards validation failed (${issues.length} issue${issues.length === 1 ? '' : 's'}):\n`,
  );
  for (const issue of issues) {
    process.stderr.write(`- ${issue}\n`);
  }
  process.exit(1);
}

process.stdout.write(
  `Sub-agent standards validation passed: ${claudeWrapperFiles.length} Claude wrappers, ${codexAdapterFiles.length} Codex adapters, and ${templateFiles.length} template files are compliant, and the register, the roster and the executive catalogue name every agent definition, the lists of roles agree, every agent file says its kind, and every definition its role.\n`,
);
