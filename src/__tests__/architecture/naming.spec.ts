import { basename, dirname } from 'node:path';
import { describe, expect, it } from 'vitest';

import { requireFiles } from './_files.ts';
import { declarationsOf, importsOf, parse } from './_syntax.ts';

/** What the name of a file says, folder by folder: its suffix is its role, so a rule can trust a name. */
const ROLES: Readonly<Record<string, RegExp>> = {
  'src/models': /^[a-z-]+\.(model|type)\.ts$/,
  'src/constants': /^[a-z-]+\.constants\.ts$/,
  'src/helpers': /^[a-z-]+\.helper\.ts$/,
  'src/drawings': /^[a-z-]+\.drawing\.ts$/,
  'src/page': /^[a-z-]+\.(section|page)\.ts$/,
  'src/client': /^([a-z-]+\.(helper|service)|main)\.ts$|^tsconfig\.json$/,
  'src/styles': /^[a-z-]+\.css$/,
  'src/texts': /^[a-z]{2}\.json$/,
  'scripts/constants': /^[a-z-]+\.constants\.ts$/,
  'scripts/helpers': /^[a-z-]+\.helper\.ts$/,
};

describe.each(Object.entries(ROLES))('Given the files of %s', (folder, role) => {
  it('Then every name ends with its role', () => {
    const unknown = requireFiles(folder)
      .map(file => basename(file))
      .filter(name => name !== 'index.ts' && !role.test(name));

    expect(unknown, 'Rename these files, or move them to the folder of their role').toEqual([]);
  });
});

describe('Given the barrels', () => {
  const barrels = requireFiles('src').filter(file => basename(file) === 'index.ts');

  it('Then they only re-export', () => {
    expect(barrels.length).toBeGreaterThan(0);
    for (const barrel of barrels) {
      expect(declarationsOf(barrel), barrel).toEqual([]);
      expect(importsOf(barrel).length, barrel).toBe(parse(barrel).statements.length);
    }
  });

  it.each(['src/models', 'src/constants', 'src/helpers'])('Then the one of %s has every file of its folder', folder => {
    const files = requireFiles(folder).filter(file => basename(file) !== 'index.ts');
    const exported = importsOf(`${folder}/index.ts`).map(path => `${folder}/${path.slice(2)}`);

    expect(exported.sort()).toEqual(files);
  });
});

describe('Given the specs', () => {
  it('Then the ones about a file have its name, in the same folder', () => {
    const specs = requireFiles('src/__tests__').filter(file => /\.(helper|service|page)\.spec\.ts$/.test(file));
    const sources = new Set([...requireFiles('src'), ...requireFiles('scripts')]);
    const tested = specs.map(spec => {
      const folder = dirname(spec).replace('src/__tests__/', '');
      const name = basename(spec).replace('.spec.ts', '.ts');
      return folder === 'scripts' ? `scripts/helpers/${name}` : `src/${folder}/${name}`;
    });

    expect(specs.length).toBeGreaterThan(10);
    expect(tested.filter(file => !sources.has(file))).toEqual([]);
  });
});
