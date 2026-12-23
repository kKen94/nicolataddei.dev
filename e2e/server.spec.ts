import { expect, test } from '@playwright/test';

/** What a browser is told on every answer, errors included: what the page may do, and what it may not. */
const SECURITY = {
  'content-security-policy': [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "style-src-attr 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "require-trusted-types-for 'script'",
    "trusted-types 'none'",
  ].join('; '),
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), geolocation=(), microphone=()',
  server: 'nginx',
};

const TYPES: Readonly<Record<string, string>> = {
  css: 'text/css',
  js: 'application/javascript; charset=utf-8',
  jpg: 'image/jpeg',
  png: 'image/png',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  woff2: 'font/woff2',
};

test.describe('Given the server of the site', () => {
  for (const path of ['/', '/it/']) {
    test(`Then ${path} is a page the browser asks for again at each visit @smoke`, async ({ request }) => {
      const answer = await request.get(path);

      expect(answer.status()).toBe(200);
      expect(answer.headers()).toMatchObject({
        ...SECURITY,
        'content-type': 'text/html; charset=utf-8',
        'content-encoding': 'gzip',
        'cache-control': 'no-cache',
      });
      const again = await request.get(path, { headers: { 'If-None-Match': answer.headers()['etag'] ?? '' } });
      expect(again.status(), 'a page that has not changed does not travel again').toBe(304);
    });
  }

  test('Then every file the pages name is there, of its type, and kept for a year @smoke', async ({ request }) => {
    const pages = await Promise.all(['/', '/it/'].map(async path => (await request.get(path)).text()));
    const files = new Set(pages.flatMap(html => html.match(/\/assets\/[\w.-]+/g) ?? []));

    expect(files.size).toBe(7);
    for (const file of files) {
      const answer = await request.get(file);
      expect(answer.status(), file).toBe(200);
      expect(answer.headers(), file).toMatchObject({
        ...SECURITY,
        'content-type': TYPES[file.split('.').at(-1) ?? ''],
        'cache-control': 'public, max-age=31536000, immutable',
      });
    }
  });

  test('Then a crawler finds what it may read, and the list of the pages', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    const [, list = ''] = /^Sitemap: (.+)$/m.exec(await robots.text()) ?? [];
    const sitemap = await request.get(new URL(list).pathname);
    const pages = [...(await sitemap.text()).matchAll(/<loc>(.+?)<\/loc>/g)].map(([, page = '']) => page);

    expect(robots.headers()).toMatchObject({ ...SECURITY, 'content-type': 'text/plain; charset=utf-8' });
    expect(sitemap.headers()).toMatchObject({
      ...SECURITY,
      'content-type': 'text/xml; charset=utf-8',
      'cache-control': 'no-cache',
    });
    expect(pages.length).toBe(2);
    for (const page of pages) {
      expect((await request.get(new URL(page).pathname, { maxRedirects: 0 })).status(), page).toBe(200);
    }
  });

  test('Then what is missing is missing, and no cache keeps the answer', async ({ request }) => {
    for (const path of ['/missing', '/it/missing', '/assets/main-AAAAAAAA.js', '/.git/config', '/50x.html']) {
      const answer = await request.get(path);
      expect(answer.status(), path).toBe(404);
      expect(answer.headers(), path).toMatchObject({ ...SECURITY, 'cache-control': 'no-store' });
    }
  });

  test('Then a folder does not list its files', async ({ request }) => {
    expect((await request.get('/assets/')).status()).toBe(403);
  });

  test('Then /it leads to /it/ without naming the server, which is behind another one', async ({ request }) => {
    const answer = await request.get('/it', { maxRedirects: 0 });

    expect(answer.status()).toBe(301);
    expect(answer.headers()['location']).toBe('/it/');
  });
});
