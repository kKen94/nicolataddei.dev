import { describe, expect, it } from 'vitest';

import { LANGUAGES } from '#constants';
import { renderSitemap } from '#page';

import { readPage } from '../_page.ts';

describe('Given the list of the pages', () => {
  it('Then it is a sitemap, with the address that each page gives for itself', () => {
    const sitemap = new DOMParser().parseFromString(renderSitemap(), 'application/xml');
    const listed = [...sitemap.querySelectorAll('urlset > url > loc')].map(({ textContent }) => textContent);
    const addresses = LANGUAGES.map(language =>
      readPage(language).querySelector('link[rel=canonical]')?.getAttribute('href'),
    );

    expect(sitemap.querySelector('parsererror')).toBeNull();
    expect(sitemap.documentElement.namespaceURI).toBe('http://www.sitemaps.org/schemas/sitemap/0.9');
    expect(listed).toEqual(addresses);
  });
});
