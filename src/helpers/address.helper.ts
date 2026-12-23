import { LANGUAGE_PATHS, SITE_URL } from '#constants';
import type { Language } from '#models';

/**
 * The whole address of the page in one language, as search engines and link previews want it.
 *
 * @param language The language of the page.
 * @returns The address.
 */
export const pageAddress = (language: Language): string => `${SITE_URL}${LANGUAGE_PATHS[language]}`;
