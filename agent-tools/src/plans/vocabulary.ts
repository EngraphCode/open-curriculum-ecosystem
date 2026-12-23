/**
 * The addresses of the planning ontology that the code has to know.
 *
 * They are the addresses of the vocabulary itself and of what the program
 * writes into the graph. No tier and no rule is named here: those are data, in
 * the ontology, the shapes and the queries.
 *
 * @packageDocumentation
 */

const ONTOLOGY = 'https://example.org/oce/planning';

/** What every term of the ontology starts with. */
export const PLAN = `${ONTOLOGY}#`;

/** The address under which each plan stands, by its `id`. */
export const PLAN_BASE = `${ONTOLOGY}/`;

/** The type of each repository that is read. */
export const PLAN_REPOSITORY = `${PLAN}Repository`;

/** What the address of every rule starts with. The rest is the rule's name. */
export const RULE_BASE = `${ONTOLOGY}-shapes#`;

/** The address under which each repository stands, by its name. */
export const REPOSITORY_BASE = 'https://example.org/oce/repository/';

const RDF = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';
const RDFS = 'http://www.w3.org/2000/01/rdf-schema#';

export const RDF_TYPE = `${RDF}type`;
export const RDF_FIRST = `${RDF}first`;
export const RDF_REST = `${RDF}rest`;
export const RDFS_LABEL = `${RDFS}label`;
export const RDFS_RANGE = `${RDFS}range`;
/** What every term of SHACL starts with. */
export const SHACL = 'http://www.w3.org/ns/shacl#';

export const OWL_CLASS = 'http://www.w3.org/2002/07/owl#Class';
export const XSD_DATE_TIME = 'http://www.w3.org/2001/XMLSchema#dateTime';
export const XSD_STRING = 'http://www.w3.org/2001/XMLSchema#string';
