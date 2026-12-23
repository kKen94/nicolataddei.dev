import type { Language, TextKey } from '#models';

import en from '../texts/en.json' with { type: 'json' };
import it from '../texts/it.json' with { type: 'json' };

/** Every text of the page. A language that misses a key does not compile. */
export const TEXTS: Readonly<Record<Language, Readonly<Record<TextKey, string>>>> = { en, it };
