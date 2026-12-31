/**
 * Check that the three lists of agent definitions each name every definition they should.
 *
 * `.agent/sub-agents/roles-and-agents.md` (§Add or Change an Agent Definition) has a new
 * template's line added to the register (`README.md` §Roles), the roster (`README.md`
 * §Roster) and, for a reviewer, the executive catalogue
 * (`.agent/memory/executive/invoke-code-experts.md`). This check finds a template one of
 * them leaves out. A definition counts as named where its name, or the name of one of its
 * declared variants, stands in backticks in the list's sections: the README's §Roster and
 * §Roles, and the catalogue's §Required Reviewer Matrix and §This host's reviewers and
 * triggers, where its dispatch lines are.
 *
 * The catalogue holds the reviewers dispatched by trigger: the general reviewers and domain
 * specialists of the Roster. It covers the Cricket panel, the corpus-analysis roles and the concept-extraction stages by
 * class, and leaves out the coordination roles and the critics of a plan, which are started by brief; those are
 * excluded by name here. The exclusion is fail-closed: a new template is reported until the catalogue names it or
 * it is added to {@link CATALOGUE_EXCLUSIONS}, and an exclusion that names no template is
 * reported too.
 *
 * @packageDocumentation
 */

const README_PATH = '.agent/sub-agents/README.md';
const CATALOGUE_PATH = '.agent/memory/executive/invoke-code-experts.md';
const CATALOGUE_SECTIONS = ['Required Reviewer Matrix', "This host's reviewers and triggers"];
const TEMPLATE_DIR = '.agent/sub-agents/templates';

/** The definitions the executive catalogue does not dispatch by trigger, so need no line there. */
export const CATALOGUE_EXCLUSIONS: ReadonlySet<string> = new Set([
  'adjudicator',
  'builder',
  'coordinator',
  'concept-comparer',
  'concept-judge',
  'concept-reader',
  'concept-scanner',
  'corpus-mapper',
  'corpus-meta',
  'corpus-reducer',
  'corpus-voter',
  'cricket-judgement',
  'cricket-procedure',
  'goal-alignment-reporter',
  'implementer',
  'plan-challenger',
  'plan-completer',
  'planner',
  'reviewer',
  'runner',
]);

/** One agent definition: a template's name and the names of the variants it declares. */
export interface AgentDefinition {
  readonly name: string;
  readonly variants: readonly string[];
}

/** The inputs of {@link getAgentDefinitionListingIssues}. */
export interface GetAgentDefinitionListingIssuesArgs {
  readonly definitions: readonly AgentDefinition[];
  /** The text of `.agent/sub-agents/README.md`. */
  readonly readme: string;
  /** The text of `.agent/memory/executive/invoke-code-experts.md`. */
  readonly catalogue: string;
}

interface Listing {
  readonly label: string;
  readonly text: string;
  readonly applies: (definition: AgentDefinition) => boolean;
}

/**
 * The body under a level-two heading, up to the next level-two heading or the end.
 *
 * @param markdown - The document's text.
 * @param heading - The heading's text, without the `## `.
 * @returns The section's body, or `undefined` when the document has no such heading.
 */
export const markdownSection = (markdown: string, heading: string): string | undefined => {
  const lines = markdown.split('\n');
  const start = lines.indexOf(`## ${heading}`);
  if (start === -1) {
    return undefined;
  }
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith('## '));
  return (end === -1 ? rest : rest.slice(0, end)).join('\n');
};

/** Every name that stands in backticks on one line of the text. */
export const backtickedNames = (text: string): ReadonlySet<string> =>
  new Set([...text.matchAll(/`([^`\n]+)`/gu)].map((match) => match[1] ?? ''));

/** Whether the definition, or a variant of it, is among the names. */
export const isNamed = (definition: AgentDefinition, names: ReadonlySet<string>): boolean =>
  [definition.name, ...definition.variants].some((name) => names.has(name));

const unlistedIssue = (label: string, name: string): string =>
  `${label}: does not name the agent definition \`${name}\` (${TEMPLATE_DIR}/${name}.md)`;

const listingIssues = (listing: Listing, definitions: readonly AgentDefinition[]): string[] => {
  const names = backtickedNames(listing.text);
  return definitions
    .filter((definition) => listing.applies(definition) && !isNamed(definition, names))
    .map((definition) => unlistedIssue(listing.label, definition.name));
};

/** A README section as a listing, or the issue that the section is missing. */
const readmeListing = (readme: string, heading: string, note: string): Listing | string => {
  const text = markdownSection(readme, heading);
  if (text === undefined) {
    return `${README_PATH}: has no "## ${heading}" section${note}`;
  }
  return { label: `${README_PATH} §${heading}${note}`, text, applies: () => true };
};

/** The catalogue's dispatch sections as one listing, or the issue naming each missing one. */
const catalogueListing = (catalogue: string): Listing | string => {
  const sections = CATALOGUE_SECTIONS.map((heading) => ({
    heading,
    text: markdownSection(catalogue, heading),
  }));
  const missing = sections.filter((section) => section.text === undefined);
  if (missing.length > 0) {
    return missing
      .map((section) => `${CATALOGUE_PATH}: has no "## ${section.heading}" section`)
      .join('; ');
  }
  return {
    label: `${CATALOGUE_PATH} (the executive catalogue)`,
    text: sections.map((section) => section.text ?? '').join('\n'),
    applies: (definition) => !CATALOGUE_EXCLUSIONS.has(definition.name),
  };
};

const staleExclusionIssues = (definitions: readonly AgentDefinition[]): string[] => {
  const templateNames = new Set(definitions.map((definition) => definition.name));
  return [...CATALOGUE_EXCLUSIONS]
    .filter((name) => !templateNames.has(name))
    .map(
      (name) =>
        `agent-definition-listings.ts: the catalogue exclusion \`${name}\` is not an agent definition under ${TEMPLATE_DIR}/`,
    );
};

/**
 * Every place a list of agent definitions leaves one out.
 *
 * @param args - The definitions and the texts of the README and the executive catalogue.
 * @returns One issue per definition a list leaves out, per missing section, and per stale
 *   catalogue exclusion; empty when every list is whole.
 */
export const getAgentDefinitionListingIssues = ({
  definitions,
  readme,
  catalogue,
}: GetAgentDefinitionListingIssuesArgs): string[] => {
  const listings: (Listing | string)[] = [
    readmeListing(readme, 'Roster', ''),
    readmeListing(readme, 'Roles', ' (the register)'),
    catalogueListing(catalogue),
  ];
  return [
    ...listings.flatMap((listing) =>
      typeof listing === 'string' ? [listing] : listingIssues(listing, definitions),
    ),
    ...staleExclusionIssues(definitions),
  ];
};
