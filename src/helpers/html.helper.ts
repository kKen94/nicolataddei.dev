import { INDENTED_BREAK } from '#constants';
import type { HtmlValue } from '#models';

import { compactNumber } from './number.helper.ts';

/** Writes one value of a template: numbers are rounded, lists are joined. */
const writeValue = (value: HtmlValue): string => {
  if (typeof value === 'number') {
    return compactNumber(value);
  }
  return typeof value === 'string' ? value : value.join('');
};

/**
 * Writes a piece of HTML or SVG. Nothing is escaped: every value comes from this repository, and the texts are HTML
 * already. The pages it makes are checked by `npm run lint:pages`.
 *
 * @param strings The fixed parts of the template.
 * @param values What goes between them.
 * @returns The piece, without the indentation of the code.
 */
export const html = (strings: TemplateStringsArray, ...values: readonly HtmlValue[]): string =>
  strings.map((part, n) => part.replace(INDENTED_BREAK, '\n') + writeValue(values[n] ?? '')).join('');
