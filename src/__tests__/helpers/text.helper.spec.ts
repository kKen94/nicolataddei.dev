import { describe, expect, it } from 'vitest';

import { plainText, translator } from '#helpers';

describe('Given the texts of the page', () => {
  it.each([
    ['en', 'Experience'],
    ['it', 'Esperienza'],
  ] as const)('Then the translator of %s gives them in that language', (language, text) => {
    expect(translator(language)('menu.experience')).toBe(text);
  });

  it.each([
    ['<b>Software architect</b> &amp; engineer', 'Software architect & engineer'],
    ['.NET Core&nbsp;3', '.NET Core 3'],
    ['micro&#8209;frontends', 'micro-frontends'],
  ])('Then outside HTML %s is read as it is on the screen', (text, words) => {
    expect(plainText(text)).toBe(words);
  });

  it('Then an entity nobody has explained is an error, not a strange word', () => {
    expect(() => plainText('caf&eacute;')).toThrow('No text is known for &eacute;');
  });
});
