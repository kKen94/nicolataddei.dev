import { basename } from 'node:path';
import { describe, expect, it } from 'vitest';

import { LANGUAGES, TEXTS } from '#constants';
import type { TextKey } from '#models';

import { requireFiles } from './_files.ts';

const KEYS = Object.keys(TEXTS.en) as TextKey[];

/** The texts that are the same in both languages: the names of the products, and the words of the trade. */
const SAME_IN_BOTH: readonly TextKey[] = [
  'bridge.browser',
  'enel.role',
  'map.replica',
  'skills.ai',
  'skills.apis-list',
  'skills.backend-list',
  'skills.cloud-list',
  'skills.frontend',
  'skills.testing-list',
];

/** The tags of a text, without what they say: a translation has the same ones, in any order. */
const tagsOf = (text: string): string[] => (text.match(/<[^>]+>/g) ?? []).sort();

describe('Given the texts of the page', () => {
  it('Then there is one file for each language, and no other', () => {
    expect(requireFiles('src/texts').map(file => basename(file, '.json'))).toEqual([...LANGUAGES].sort());
  });

  it('Then the keys are in alphabetical order', () => {
    const keys = KEYS.map(key => key.toLowerCase());

    expect(keys, 'Run npm run lint:fix').toEqual([...keys].sort());
  });

  it.each(LANGUAGES)('Then %s has the keys of the others, in the same order, each with a text', language => {
    expect(Object.keys(TEXTS[language])).toEqual(KEYS);
    expect(KEYS.filter(key => TEXTS[language][key].trim() === '')).toEqual([]);
  });

  it('Then a translation keeps the tags of the original', () => {
    const different = KEYS.filter(key => tagsOf(TEXTS.it[key]).join() !== tagsOf(TEXTS.en[key]).join());

    expect(different).toEqual([]);
  });

  it('Then what is not translated is meant to be the same', () => {
    expect(KEYS.filter(key => TEXTS.it[key] === TEXTS.en[key])).toEqual(SAME_IN_BOTH);
  });

  it.each(LANGUAGES)('Then %s is typeset: curly apostrophes and quotes, no double spaces', language => {
    // A tag has straight quotes of its own.
    const words = (text: string): string => text.replace(/<[^>]+>/g, '|');

    expect(KEYS.filter(key => /['"]| {2}|\.\.\./.test(words(TEXTS[language][key])))).toEqual([]);
  });
});
