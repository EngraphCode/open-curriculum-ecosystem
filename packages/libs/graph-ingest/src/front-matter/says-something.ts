/** Characters that take a place in a text and show nothing. */
const UNSEEN = /\p{Default_Ignorable_Code_Point}/gu;
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

/** Whether a reader of a text sees a letter or a digit in it. */
export const saysSomething = (text: string): boolean =>
  LETTER_OR_DIGIT.test(text.replaceAll(UNSEEN, ''));
