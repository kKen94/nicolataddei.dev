/** The significant digits a number keeps in a drawing: what they leave out is far smaller than a pixel. */
export const SIGNIFICANT_DIGITS = 6;

/** The entities the texts use, and what each one is outside HTML. */
export const ENTITIES: Readonly<Record<string, string>> = { amp: '&', nbsp: ' ', '#8209': '-' };

/** A line break with the indentation after it: it belongs to the code, not to the page. */
export const INDENTED_BREAK = /\n\s+/g;
