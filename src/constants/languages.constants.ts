import type { Language } from '#models';

/** The languages of the page. The first is the one the site opens in (ADR 0004). */
export const LANGUAGES = ['en', 'it'] as const satisfies readonly Language[];

/** Where the page of each language lives. */
export const LANGUAGE_PATHS: Readonly<Record<Language, string>> = { en: '/', it: '/it/' };
