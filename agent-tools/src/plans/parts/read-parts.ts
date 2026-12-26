/**
 * Each rule that is tried, with its file and all its parts.
 *
 * @packageDocumentation
 */

import type { Quad } from '@oaknational/graph-core/term';
import type { RuleQuery } from '@oaknational/graph-validate';
import { err, ok, type Result } from '@oaknational/result';

import { ruleNames, toRuleQuery, type PlanningOntology } from '../build-graph.js';
import type { CouldNotRunError } from '../command-result.js';
import { madeBy, withDerivedPlaces } from '../derived-places.js';
import type { TextFile } from '../file-system.js';
import type { OntologyFiles } from '../read-ontology.js';
import { readTurtle } from '../read-turtle.js';
import { RULE_BASE } from '../vocabulary.js';
import type { NotMade, Part, RuleText } from './part.js';
import { partsOfQuery } from './query-parts.js';
import { partsOfShape } from './shape-parts.js';
import { statementsOf } from './shape-statements.js';

/** One rule, with where it stands and all its parts. */
export interface RuleParts {
  readonly rule: string;
  readonly address: string;
  /** Its file, from the folder of the ontology. */
  readonly file: string;
  readonly whole: RuleText;
  readonly parts: readonly (Part | NotMade)[];
}

interface ShapeFile {
  readonly path: string;
  readonly quads: readonly Quad[];
}

/** Read each file of shapes by itself, so that a rule is known by its file, as the run has it. */
function readShapeFiles(
  files: readonly TextFile[],
  { terms, relations }: PlanningOntology,
): Result<readonly ShapeFile[], CouldNotRunError> {
  const read: ShapeFile[] = [];
  for (const file of files) {
    const quads = readTurtle([file]);
    if (!quads.ok) {
      return quads;
    }
    const placed = withDerivedPlaces(quads.value, terms, madeBy(relations));
    read.push({ path: file.path, quads: placed });
  }
  return ok(read);
}

function ofQuery(rule: string, path: string, query: RuleQuery): RuleParts {
  const whole = { shapes: [], ruleQueries: [query] };
  return {
    rule,
    address: query.rule,
    file: `queries/rules/${path}`,
    whole,
    parts: partsOfQuery(query),
  };
}

function ofShape(rule: string, address: string, { path, quads }: ShapeFile): RuleParts {
  const whole = { shapes: statementsOf(address, quads), ruleQueries: [] };
  return { rule, address, file: `shapes/${path}`, whole, parts: partsOfShape(address, quads) };
}

/** Every rule that is asked for, or all where none is, or the first name that is no rule's. */
export function readParts(
  files: OntologyFiles,
  ontology: PlanningOntology,
  only: readonly string[],
): Result<readonly RuleParts[], CouldNotRunError> {
  const shapeFiles = readShapeFiles(files.shapes, ontology);
  if (!shapeFiles.ok) {
    return shapeFiles;
  }
  const rules: RuleParts[] = [];
  for (const name of only.length === 0 ? ruleNames(ontology) : new Set(only)) {
    const address = `${RULE_BASE}${name}`;
    const query = files.ruleQueries.find((file) => toRuleQuery(file, RULE_BASE).rule === address);
    const shape = shapeFiles.value.find(({ quads }) =>
      quads.some(({ subject }) => subject.value === address),
    );
    if (query !== undefined) {
      rules.push(ofQuery(name, query.path, toRuleQuery(query, RULE_BASE)));
    } else if (shape !== undefined) {
      rules.push(ofShape(name, address, shape));
    } else {
      return err({ name: 'no-rule', message: `${name} is no shape and no query.` });
    }
  }
  return ok(rules);
}
