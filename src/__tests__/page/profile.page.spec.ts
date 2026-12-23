import { describe, expect, it } from 'vitest';

import { LANGUAGES, PROFILE_LINKS } from '#constants';
import { pageAddress, translator } from '#helpers';
import type { Language, Translate } from '#models';
import { renderProfile } from '#page';

import { ASSETS, readPage } from '../_page.ts';

/** The part of the profile these tests look at. */
interface Profile {
  readonly '@type': string;
  readonly mainEntity: {
    readonly '@id': string;
    readonly url: string;
    readonly jobTitle: string;
    readonly worksFor: { readonly name: string };
    readonly knowsAbout: readonly string[];
    readonly sameAs: readonly string[];
  };
}

const write = (language: Language, t: Translate = translator(language)): string =>
  renderProfile({ language, t, assets: ASSETS });

/** Everything a page says: the profile of the person first. */
const read = (written: string): readonly [Profile, ...{ '@type': string }[]] =>
  (JSON.parse(written) as { '@graph': [Profile] })['@graph'];

describe.each(LANGUAGES)('Given what the page in %s says to a search engine', language => {
  const [profile] = read(write(language));
  const page = readPage(language);

  it('Then it is the profile of a person, with what Google asks for', () => {
    expect(profile).toMatchObject({
      '@type': 'ProfilePage',
      url: pageAddress(language),
      inLanguage: language,
      mainEntity: {
        '@type': 'Person',
        name: 'Nicola Taddei',
        image: 'https://nicolataddei.com/assets/portrait.webp',
        description: page.querySelector('meta[name=description]')?.getAttribute('content'),
        sameAs: Object.values(PROFILE_LINKS),
      },
    });
  });

  it('Then it says nothing that the page does not show', () => {
    // On the page some spaces and hyphens never break the line: they are the same words.
    const shown = page.body.textContent.replaceAll('\u00a0', ' ').replaceAll('\u2011', '-');
    const { jobTitle, worksFor, knowsAbout, sameAs } = profile.mainEntity;
    const links = [...page.querySelectorAll('a')].map(link => link.getAttribute('href'));

    expect(knowsAbout.length).toBeGreaterThan(30);
    expect([jobTitle, worksFor.name, ...knowsAbout].filter(words => !shown.includes(words))).toEqual([]);
    expect(sameAs.filter(address => !links.includes(address))).toEqual([]);
  });

  it('Then its words have neither tags nor entities', () => {
    expect(write(language)).not.toMatch(/<|&#?\w+;/);
  });
});

describe('Given what the two pages say', () => {
  const [english, italian] = LANGUAGES.map(language => read(write(language)));

  it('Then they speak of one person', () => {
    expect(italian?.[0].mainEntity['@id']).toBe(english?.[0].mainEntity['@id']);
    expect(italian?.[0].mainEntity.url).toBe(english?.[0].mainEntity.url);
  });

  it('Then only the first one names the site: Google reads its name nowhere else', () => {
    expect(english?.slice(1)).toEqual([
      { '@type': 'WebSite', name: 'Nicola Taddei', url: 'https://nicolataddei.com/' },
    ]);
    expect(italian).toHaveLength(1);
  });
});

describe('Given texts that are not the ones of today', () => {
  it('Then none of them can close the element the data are in', () => {
    expect(write('en', () => 'the end: </script')).not.toContain('<');
  });

  it('Then a list with nothing in bold adds no skill', () => {
    expect(read(write('en', () => 'React, Vue'))[0].mainEntity.knowsAbout).toEqual([]);
  });
});
