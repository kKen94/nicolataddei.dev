import { expect, test } from '@playwright/test';

const PAGES = ['/', '/it/'];

/** What a server calls each kind of file: the one of the tests and GitHub's give the script two names, both right. */
const TYPES: Readonly<Record<string, RegExp>> = {
  css: /^text\/css\b/,
  js: /^(application|text)\/javascript\b/,
  jpg: /^image\/jpeg$/,
  png: /^image\/png$/,
  svg: /^image\/svg\+xml$/,
  webp: /^image\/webp$/,
  woff2: /^font\/woff2$/,
};

test.describe('Given the server of the site', () => {
  test('Then the pages and every file they name are there, each of its type @smoke', async ({ request }) => {
    const files = new Set<string>();
    for (const path of PAGES) {
      const answer = await request.get(path, { maxRedirects: 0 });
      expect(answer.status(), path).toBe(200);
      expect(answer.headers()['content-type'], path).toBe('text/html; charset=utf-8');
      for (const [file] of (await answer.text()).matchAll(/\/assets\/[\w.-]+/g)) {
        files.add(file);
      }
    }

    expect(files.size).toBe(7);
    for (const file of files) {
      const answer = await request.get(file);
      expect(answer.status(), file).toBe(200);
      expect(answer.headers()['content-type'], file).toMatch(TYPES[file.split('.').at(-1) ?? ''] ?? /^a known type$/);
    }
  });

  test('Then a crawler finds what it may read, and the list of the pages @smoke', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    const [, list = ''] = /^Sitemap: (.+)$/m.exec(robots) ?? [];
    const sitemap = await (await request.get(new URL(list).pathname)).text();
    const pages = [...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map(([, page = '']) => new URL(page).pathname);

    expect(pages).toEqual(PAGES);
  });

  test('Then what is missing is missing @smoke', async ({ request }) => {
    for (const path of ['/missing', '/it/missing', '/assets/main-AAAAAAAA.js', '/.git/config']) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });

  test('Then /it leads to /it/ @smoke', async ({ request }) => {
    const answer = await request.get('/it');

    expect(answer.status()).toBe(200);
    expect(new URL(answer.url()).pathname).toBe('/it/');
  });

  test('Then the published site is at the address its pages declare @smoke', async ({ request, baseURL }) => {
    test.skip(!process.env['BASE_URL'], 'the build on this machine is not at its address');
    const [, address = ''] = /<link rel="canonical" href="(.+?)">/.exec(await (await request.get('/')).text()) ?? [];

    expect(new URL(address).host).toBe(new URL(baseURL ?? '').host);
  });
});
