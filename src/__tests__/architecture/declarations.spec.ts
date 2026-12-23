import { basename } from 'node:path';
import { describe, expect, it } from 'vitest';

import { requireFiles } from './_files.ts';
import { type Kind, declarationsOf } from './_syntax.ts';

const isCode = (file: string): boolean => file.endsWith('.ts') && !file.startsWith('src/__tests__/');

const FILES = [...requireFiles('src'), ...requireFiles('scripts')]
  .filter(isCode)
  .filter(file => basename(file) !== 'index.ts');

/** What each kind of file may declare at its top. The entry points, such as main.ts, put the pieces together. */
const RULES: readonly (readonly [files: RegExp, kinds: readonly Kind[], where: string])[] = [
  [/\.(model|type)\.ts$/, ['type'], 'src/models holds the types, and nothing else'],
  [/\.constants\.ts$/, ['value'], 'a constants file holds the values, and nothing else'],
  [/\.service\.ts$/, ['class'], 'a service holds its class: move the rest to the helpers and the constants'],
  [/\.(helper|section|page)\.ts$/, ['function'], 'move the values to the constants and the types to the models'],
  // The measures of a drawing are the drawing: they stay with it.
  [/\.drawing\.ts$/, ['function', 'value'], 'move the types to the models'],
];

describe.each(RULES)('Given the files that end with %s', (files, kinds, where) => {
  const declared = FILES.filter(file => files.test(file)).flatMap(file =>
    declarationsOf(file).map(declaration => ({ file, ...declaration })),
  );

  it(`Then they declare only what is theirs: ${kinds.join(' and ')}`, () => {
    const misplaced = declared.filter(({ kind }) => !kinds.includes(kind));

    expect(declared.length, 'The rule must see some declarations, or it checks nothing').toBeGreaterThan(0);
    expect(
      misplaced.map(({ file, name }) => `${file}: ${name}`),
      where,
    ).toEqual([]);
  });
});

describe('Given the types', () => {
  it('Then each one has a file of its own, with its name', () => {
    const files = FILES.filter(file => file.startsWith('src/models/'));
    const wrong = files.filter(file => {
      const name = basename(file).split('.')[0] ?? '';
      const type = name.replace(/(^|-)([a-z])/g, (_, __, letter: string) => letter.toUpperCase());
      return (
        declarationsOf(file)
          .map(declaration => declaration.name)
          .join() !== type
      );
    });

    expect(files.length).toBeGreaterThan(0);
    expect(wrong).toEqual([]);
  });
});

describe('Given the measures of a drawing', () => {
  it('Then no drawing shares its own: a value two files read is a constant', () => {
    const shared = FILES.filter(file => file.endsWith('.drawing.ts')).flatMap(file =>
      declarationsOf(file)
        .filter(({ kind, exported }) => kind === 'value' && exported)
        .map(({ name }) => `${file}: ${name}`),
    );

    expect(shared, 'Move these to src/constants').toEqual([]);
  });
});
