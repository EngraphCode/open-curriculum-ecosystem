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

/** The ontology itself, which stands in the graph for the run that reads the plans. */
export const PLANNING = ONTOLOGY;

/** What every term of the ontology starts with. */
export const PLAN = `${ONTOLOGY}#`;
/** The graph of what main held. */
export const ON_MAIN = `${PLAN}onMain`;
/** The graph of what the files of plans say, each statement as it is written. */
export const AS_WRITTEN = `${PLAN}asWritten`;

/** The address under which each plan, and each part of one, stands by its `id`. */
export const PLAN_BASE = `${ONTOLOGY}/`;

/** The address under which each version of a text stands. */
export const VERSION_BASE = `${ONTOLOGY}/version/`;

/** What the address of every rule starts with. The rest is the rule's name. */
export const RULE_BASE = `${ONTOLOGY}-shapes#`;

/** What the address of every query of an answer starts with, before its name. */
export const ANSWER_BASE = `${ONTOLOGY}-answers#`;

/** What the address of every relation that is derived starts with, before its name. */
export const RELATION_BASE = `${ONTOLOGY}-relations#`;

const RDF = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';
const RDFS = 'http://www.w3.org/2000/01/rdf-schema#';

export const RDF_TYPE = `${RDF}type`;
export const RDF_FIRST = `${RDF}first`;
export const RDF_NIL = `${RDF}nil`;
export const RDF_REST = `${RDF}rest`;
export const RDFS_DOMAIN = `${RDFS}domain`;
export const RDFS_LABEL = `${RDFS}label`;
export const RDFS_RANGE = `${RDFS}range`;
export const RDFS_SUB_CLASS_OF = `${RDFS}subClassOf`;
export const RDFS_SUB_PROPERTY_OF = `${RDFS}subPropertyOf`;
/** What every term of SKOS starts with. */
export const SKOS = 'http://www.w3.org/2004/02/skos/core#';
/** What every term of SHACL starts with. */
export const SHACL = 'http://www.w3.org/ns/shacl#';

export const OWL_CLASS = 'http://www.w3.org/2002/07/owl#Class';
export const OWL_UNION_OF = 'http://www.w3.org/2002/07/owl#unionOf';
export const OWL_OBJECT_PROPERTY = 'http://www.w3.org/2002/07/owl#ObjectProperty';
const XSD = 'http://www.w3.org/2001/XMLSchema#';
export const XSD_BOOLEAN = `${XSD}boolean`;
export const XSD_DATE_TIME = `${XSD}dateTime`;
export const XSD_INTEGER = `${XSD}integer`;
export const XSD_STRING = `${XSD}string`;

/** What the loader says of a file and its text, and no author typed. */
export const OF_THE_FILE: ReadonlySet<string> = new Set(
  [
    'readFrom',
    'filePath',
    'idBefore',
    'lineCount',
    'characterCount',
    'frontMatterCount',
    'frontMatterCommentCount',
    'tickedBoxCount',
  ].map((name) => PLAN + name),
);
