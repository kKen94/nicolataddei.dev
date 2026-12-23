import { LANGUAGES } from '#constants';
import { html, pageAddress } from '#helpers';

/**
 * Writes the list of the pages for the search engines. Which one is the translation of which is in the pages already
 * (`hreflang`), and Google does not want it twice.
 *
 * @returns The XML of the sitemap.
 */
export const renderSitemap = (): string => html`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${LANGUAGES.map(language => html`<url><loc>${pageAddress(language)}</loc></url>\n`)}</urlset>
`;
