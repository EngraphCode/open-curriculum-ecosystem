import { Lexer } from 'yaml';

/**
 * Count the comments of some front matter. A `#` inside a text opens no piece of YAML, since a
 * text in quotes starts with its quote, and a block of text with its indent.
 */
export function countComments(yaml: string): number {
  return [...new Lexer().lex(yaml)].filter((lexeme) => lexeme.startsWith('#')).length;
}
