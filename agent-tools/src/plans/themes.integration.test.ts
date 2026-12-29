/** Proves when the list of themes is refused as no copy of the page of impact areas. */

import { describe, expect, it } from 'vitest';

import { treeOf } from './test-helpers/tree.js';
import { checkThemes } from './themes.js';

const PAGE = '/repo/.agent/plans/impact-areas.md';
const THEMES = '/repo/.agent/ontologies/planning/themes.ttl';

const SERVED = '| `served-surface` | The tools, and "resources" — over MCP |';
const KIT = '| `innovation-kit` | What turns capabilities into experiences |';

const pageOf = (...rows: readonly string[]): string =>
  ['# Impact areas', '', '| Area | What it covers |', '| --- | --- |', ...rows, ''].join('\n');

const PREFIXES = `
  @prefix theme: <https://terms.example.org/theme/> .
  @prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .
  @prefix skos: <http://www.w3.org/2004/02/skos/core#> .
  theme:all a skos:ConceptScheme ; rdfs:label "Impact areas"@en ; skos:definition "All."@en .
`;
const SERVED_THEME = `theme:served-surface a skos:Concept ; rdfs:label "served-surface"@en ;
  skos:definition "The tools, and \\"resources\\" — over MCP"@en .`;
const KIT_THEME = `theme:innovation-kit a skos:Concept ; rdfs:label "innovation-kit"@en ;
  skos:definition "What turns capabilities into experiences"@en .`;

const themesOf = (...themes: readonly string[]): string => [PREFIXES, ...themes].join('\n');

const checkFiles = async (
  files: Readonly<Record<string, string>>,
): ReturnType<typeof checkThemes> =>
  checkThemes({ argv: [], cwd: '/repo', fileSystem: treeOf(files) });

describe('checkThemes', () => {
  it('passes a list that has the names and the wording of the page, in another order', async () => {
    const result = await checkFiles({
      [PAGE]: pageOf(SERVED, KIT),
      [THEMES]: themesOf(KIT_THEME, SERVED_THEME),
    });

    expect(result).toMatchObject({ exitCode: 0, errors: [] });
  });

  it.each([
    [
      'whose wording differs by one word',
      pageOf(SERVED, KIT.replace('experiences', 'products')),
      themesOf(SERVED_THEME, KIT_THEME),
    ],
    ['that is on the page alone', pageOf(SERVED, KIT), themesOf(SERVED_THEME)],
    ['that is in the list alone', pageOf(SERVED), themesOf(SERVED_THEME, KIT_THEME)],
    [
      'that the page holds twice, with two wordings',
      pageOf(SERVED, KIT, KIT.replace('experiences', 'products')),
      themesOf(SERVED_THEME, KIT_THEME),
    ],
    [
      'that has no wording in the list',
      pageOf(SERVED, KIT),
      themesOf(
        SERVED_THEME,
        'theme:innovation-kit a skos:Concept ; rdfs:label "innovation-kit"@en .',
      ),
    ],
  ])('refuses, by its name alone, a theme %s', async (_, page, themes) => {
    const { exitCode, errors } = await checkFiles({ [PAGE]: page, [THEMES]: themes });

    expect(exitCode).toBe(1);
    expect(errors.join('\n')).toContain('innovation-kit');
    expect(errors.join('\n')).not.toContain('served-surface');
  });

  it.each([
    ['with no backticks', '| innovation-kit | What turns capabilities into experiences |'],
    ['with no wording', '| `innovation-kit` |'],
    ['set in by two spaces, with one backtick', '  | `innovation-kit | What turns |'],
  ])('refuses a row of the page %s, by its text', async (_, row) => {
    const { exitCode, errors } = await checkFiles({
      [PAGE]: pageOf(SERVED, row),
      [THEMES]: themesOf(SERVED_THEME),
    });

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toMatch(/^bad-area: /u);
    expect(errors.join('\n')).toContain(row.trim());
  });

  it.each([
    ['a page with no area', { [PAGE]: pageOf(), [THEMES]: themesOf() }, 'impact-areas.md'],
    ['a list with no theme', { [PAGE]: pageOf(KIT), [THEMES]: themesOf() }, 'themes.ttl'],
    ['a page that is not there', { [THEMES]: themesOf(KIT_THEME) }, 'impact-areas.md'],
    ['a list that is not there', { [PAGE]: pageOf(KIT) }, 'themes.ttl'],
    ['a list that is no Turtle', { [PAGE]: pageOf(KIT), [THEMES]: 'theme:' }, 'themes.ttl'],
  ])('cannot compare %s, and names the file', async (_, files, file) => {
    const { exitCode, errors } = await checkFiles(files);

    expect(exitCode).toBe(2);
    expect(errors.join('\n')).toContain(file);
  });
});
