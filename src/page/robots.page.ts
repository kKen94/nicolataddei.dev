import { SITEMAP_PATH, SITE_URL } from '#constants';

/**
 * Writes robots.txt: whoever reads the site for a search engine may read it all, and finds the list of its pages.
 *
 * @returns The text of the file.
 */
export const renderRobots = (): string => `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}${SITEMAP_PATH}\n`;
