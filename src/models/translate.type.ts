import type { TextKey } from './text-key.type.ts';

/** Gives a text in the language of the page being written. The texts are HTML: some have tags or entities. */
export type Translate = (key: TextKey) => string;
