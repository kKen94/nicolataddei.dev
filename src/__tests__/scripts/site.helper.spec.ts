import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { LANGUAGES, TEXTS } from '#constants';

import { addressOf, buildSite } from '../../../scripts/helpers/site.helper.ts';

describe('Given a build of the site', () => {
  let root: string;
  let sizes: Map<string, number>;

  const read = (file: string): Promise<string> => readFile(join(root, 'first', file), 'utf8');
  const fileThat = (pattern: RegExp): string => [...sizes.keys()].find(file => pattern.test(file)) ?? 'no such file';

  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), 'site-'));
    await mkdir(join(root, 'first'));
    await writeFile(join(root, 'first', 'left-behind.html'), 'from an older build');
    sizes = await buildSite(join(root, 'first'));
  });

  afterAll(() => rm(root, { recursive: true, force: true }));

  it('Then it holds the two pages and their files, each with the hash of its content in the name', () => {
    const names = [...sizes.keys()].map(file => file.replace(/-[A-Z0-9]{8}(?=\.)/, '-HASH'));

    expect(names.sort()).toEqual([
      'assets/icon-HASH.png',
      'assets/icon-HASH.svg',
      'assets/main-HASH.css',
      'assets/main-HASH.js',
      'assets/mona-sans-latin-standard-normal-HASH.woff2',
      'assets/mona-sans-license.txt',
      'assets/portrait-HASH.webp',
      'assets/preview-HASH.jpg',
      'index.html',
      'it/index.html',
      'robots.txt',
      'sitemap.xml',
    ]);
  });

  it.each(['index.html', 'it/index.html'])('Then every file %s asks for is there', async page => {
    expect.assertions(2);
    const asked = [...new Set((await read(page)).match(/\/assets\/[\w.-]+/g))];

    expect(asked).toHaveLength(7);
    expect(asked.filter(address => !existsSync(join(root, 'first', address)))).toEqual([]);
  });

  it('Then the styles ask for the font the page has already asked for', async () => {
    expect.assertions(1);
    const font = fileThat(/\.woff2$/).replace('assets/', '');

    expect(await read(fileThat(/\.css$/))).toContain(`url("./${font}")`);
  });

  it('Then the script brings along no text of the page and no drawing', async () => {
    expect.assertions(3);
    const script = await read(fileThat(/\.js$/));
    const texts = LANGUAGES.flatMap(language => Object.values(TEXTS[language])).filter(({ length }) => length > 25);

    expect(texts.length).toBeGreaterThan(100);
    expect(texts.filter(text => script.includes(text))).toEqual([]);
    expect(script).not.toContain('<svg');
  });

  it('Then building again gives the same files', async () => {
    expect.assertions(2);
    const again = await buildSite(join(root, 'second'));

    expect([...again]).toEqual([...sizes]);
    expect(await readFile(join(root, 'second/index.html'), 'utf8')).toBe(await read('index.html'));
  });

  it('Then a build over its budget fails, and says of what', async () => {
    expect.assertions(1);

    await expect(buildSite(join(root, 'third'), { '.css': 10 })).rejects.toThrow(
      /over its budgets[\s\S]*the \.css files weigh \d+ bytes, over the 10 of their budget/,
    );
  });
});

describe('Given what esbuild says about a build', () => {
  const metafile = {
    inputs: {},
    outputs: {
      'out/assets/main-A.css': {
        bytes: 1,
        imports: [],
        exports: [],
        entryPoint: 'main.css',
        inputs: { 'font.woff2': { bytesInOutput: 0 } },
      },
      'out/assets/font-B.woff2': { bytes: 1, imports: [], exports: [], inputs: { 'font.woff2': { bytesInOutput: 1 } } },
    },
  };

  it('Then a file has the address of what came out of it, not of what uses it', () => {
    expect(addressOf(metafile, 'main.css', 'out')).toBe('/assets/main-A.css');
    expect(addressOf(metafile, 'font.woff2', 'out')).toBe('/assets/font-B.woff2');
  });

  it('Then a source nothing came out of is an error', () => {
    expect(() => addressOf(metafile, 'other.woff2', 'out')).toThrow('Nothing came out of other.woff2');
  });
});
