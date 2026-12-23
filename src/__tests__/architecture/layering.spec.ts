import { basename } from 'node:path';
import { describe, expect, it } from 'vitest';

import { readSource, requireFiles, resolveFrom } from './_files.ts';
import { importsOf } from './_syntax.ts';

/**
 * The layers of the page, each in a folder of `src`, and what each may import. A layer with a barrel is reached by its
 * alias (`imports` in package.json); the browser code has none, because nothing may import it.
 */
const LAYERS: Readonly<Record<string, readonly string[]>> = {
  models: [],
  constants: ['models'],
  helpers: ['models', 'constants'],
  drawings: ['models', 'constants', 'helpers'],
  page: ['models', 'constants', 'helpers', 'drawings'],
  client: ['models', 'constants', 'helpers'],
};

/** The folders of `src` that hold no code. */
const NOT_LAYERS = ['__tests__', 'assets', 'styles', 'texts'];

/** The texts are data, next to the layers: only their type and the constant that holds them read the files. */
const TEXTS = /^src\/texts\/[a-z]{2}\.json$/;

describe('Given the folders of the code', () => {
  it('Then each one is a layer with its rule, or is known to hold no code', () => {
    const folders = new Set(requireFiles('src').map(file => file.split('/')[1] ?? ''));

    expect([...folders].sort()).toEqual([...Object.keys(LAYERS), ...NOT_LAYERS].sort());
  });

  it('Then every alias leads to the barrel of its layer', () => {
    const { imports } = JSON.parse(readSource('package.json')) as { imports: Record<string, string> };
    const barrels = requireFiles('src').filter(file => basename(file) === 'index.ts');

    expect(imports).toEqual(Object.fromEntries(barrels.map(file => [`#${file.split('/')[1]}`, `./${file}`])));
  });
});

describe.each(Object.entries(LAYERS))('Given a file of %s', (layer, allowed) => {
  const files = requireFiles(`src/${layer}`).filter(file => file.endsWith('.ts'));
  const imports = files.flatMap(file => importsOf(file).map(path => ({ file, path })));

  it('Then it imports only the layers before its own, by alias', () => {
    const wrong = imports
      .filter(({ path }) => path.startsWith('#') && !allowed.includes(path.slice(1)))
      .map(({ file, path }) => `${file} imports ${path}`);

    expect(wrong, `A file of ${layer} may import only: ${allowed.join(', ') || 'nothing'}`).toEqual([]);
  });

  it('Then a relative import stays inside the layer, and names the file, not the barrel', () => {
    const wrong = imports
      .filter(({ path }) => path.startsWith('.'))
      .map(({ file, path }) => ({ file, target: resolveFrom(file, path) }))
      .filter(({ target }) => !target.startsWith(`src/${layer}/`) || basename(target) === 'index.ts')
      .filter(({ target }) => !(['models', 'constants'].includes(layer) && TEXTS.test(target)))
      .map(({ file, target }) => `${file} imports ${target}`);

    expect(wrong, 'Reach another layer by its alias, and a neighbour by its file').toEqual([]);
  });

  it('Then it needs no package: the page and its script are all written here', () => {
    const packages = imports
      .filter(({ path }) => !/^[.#]/.test(path))
      .map(({ file, path }) => `${file} imports ${path}`);

    expect(packages).toEqual([]);
  });
});
