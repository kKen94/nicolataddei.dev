import type en from '../texts/en.json';

/** The name of a text. A language that misses one does not compile. */
export type TextKey = keyof typeof en;
