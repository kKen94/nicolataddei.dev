import { describe, expect, it } from 'vitest';

import {
  CURRENT_JOB,
  EARLIER_JOBS,
  LANGUAGES,
  LANGUAGE_PATHS,
  MENU_SECTIONS,
  PROBLEMS,
  ROOMS,
  SITE_URL,
  TEXTS,
} from '#constants';
import { translator } from '#helpers';
import { renderPage, renderProfile } from '#page';

import { ASSETS, pageHtml, readPage } from '../_page.ts';

/** What the tab, a search result and a shared link call each page. */
const TITLES = {
  en: 'Nicola Taddei | Software architect and engineer',
  it: 'Nicola Taddei | Software architect & engineer',
} as const;

/** What the attribute of every element that matches a selector says. */
const valuesOf = (page: Document, selector: string, attribute: string): string[] =>
  [...page.querySelectorAll(selector)].map(element => element.getAttribute(attribute) ?? '');

const contentOf = (page: Document, name: string): string | null | undefined =>
  page.querySelector(`meta[name="${name}"], meta[property="${name}"]`)?.getAttribute('content');

/**
 * The skeleton of a page: what has an id, a class or data. The texts have tags of their own, which may differ, and each
 * page shows the flag of the other.
 */
const skeletonOf = (page: Document): string[] =>
  [...page.querySelectorAll('body :is([id], [class], [data-play]):not(.flag *)')].map(
    ({ localName, id, classList }) => `${localName}#${id}.${classList.value}`,
  );

describe.each(LANGUAGES)('Given the page in %s', language => {
  const page = readPage(language);

  it('Then it says its language and its address, and where the other language is', () => {
    expect(page.documentElement.lang).toBe(language);
    expect(valuesOf(page, 'link[rel=canonical]', 'href')).toEqual([SITE_URL + LANGUAGE_PATHS[language]]);
    expect(valuesOf(page, 'link[rel=alternate]', 'hreflang')).toEqual(['en', 'it', 'x-default']);
    expect(valuesOf(page, 'link[rel=alternate]', 'href')).toEqual([
      'https://nicolataddei.dev/',
      'https://nicolataddei.dev/it/',
      'https://nicolataddei.dev/',
    ]);
  });

  it('Then it says what the browser may let it do, before it asks for any file', () => {
    const [first, second] = page.head.children;

    expect(first?.getAttribute('charset')).toBe('utf-8');
    expect(second?.getAttribute('http-equiv')).toBe('Content-Security-Policy');
    expect(second?.getAttribute('content')).toBe(
      "default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self'; " +
        "font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; " +
        "require-trusted-types-for 'script'; trusted-types 'none'",
    );
  });

  it('Then a search result shows its title, a description, the icon and a large picture', () => {
    expect(page.title).toBe(TITLES[language]);
    expect(contentOf(page, 'description')?.length).toBeGreaterThan(100);
    expect(contentOf(page, 'robots')).toBe('max-image-preview:large');
    // Google reads no icon in SVG.
    expect(valuesOf(page, 'link[rel=icon][type="image/png"]', 'href')).toEqual([ASSETS.iconPicture]);
    expect(page.querySelector('script[type="application/ld+json"]')?.textContent).toBe(
      renderProfile({ language, t: translator(language), assets: ASSETS }),
    );
  });

  it('Then a link to it shows its title, the same description and a picture', () => {
    expect(contentOf(page, 'og:title')).toBe(TITLES[language]);
    expect(contentOf(page, 'og:url')).toBe(SITE_URL + LANGUAGE_PATHS[language]);
    expect(contentOf(page, 'og:image')).toBe('https://nicolataddei.dev/assets/preview.jpg');
    expect(contentOf(page, 'og:image:alt')).toBe(TEXTS[language]['first.portrait']);
    expect(contentOf(page, 'og:description')).toBe(contentOf(page, 'description'));
  });

  it('Then it asks only for the files of the build', () => {
    const asked = [
      ...valuesOf(page, '[src]', 'src'),
      ...valuesOf(page, 'link:not([rel=canonical], [rel=alternate])', 'href'),
    ];

    const { font, icon, iconPicture, portrait, script, styles } = ASSETS;

    // The picture of the icon is there twice: for the tab, and for the home screen of an iPhone.
    expect(asked.sort()).toEqual([font, icon, iconPicture, iconPicture, portrait, script, styles].sort());
  });

  it('Then every id is there once, and every link inside the page has where to go', () => {
    const ids = valuesOf(page, '[id]', 'id');
    const wanted = [
      ...valuesOf(page, 'a[href^="#"]', 'href').map(href => href.slice(1)),
      ...valuesOf(page, '[aria-labelledby]', 'aria-labelledby'),
    ];

    expect(new Set(ids).size).toBe(ids.length);
    expect(wanted.length).toBeGreaterThan(MENU_SECTIONS.length);
    // For a browser `#top` is the start of the page, unless an element has that name: the menu, which never leaves the
    // screen, once had it, and the way back to the top led nowhere.
    expect(wanted.filter(id => !ids.includes(id))).toEqual(['top']);
  });

  it('Then every link that leaves the page is safe and complete', () => {
    const outside = valuesOf(page, 'a[href]', 'href').filter(href => !href.startsWith('#') && !href.startsWith('/'));

    expect(outside.length).toBeGreaterThan(10);
    for (const href of outside) {
      expect(new URL(href).protocol).toBe('https:');
    }
  });

  it('Then links with the same name lead to the same place, for who hears them one after the other', () => {
    const places = new Map<string, Set<string>>();
    for (const link of page.querySelectorAll('a')) {
      const name = link.getAttribute('aria-label') ?? link.textContent.trim();
      places.set(name, (places.get(name) ?? new Set()).add(link.href));
    }

    expect(places.size).toBeGreaterThan(15);
    expect([...places].filter(([, addresses]) => addresses.size > 1)).toEqual([]);
  });

  it('Then a name given to a link has in it the words on the screen, which is how a voice command calls it', () => {
    const named = [...page.querySelectorAll('a[aria-label]')];
    const mute = named.filter(link => !link.getAttribute('aria-label')?.includes(link.textContent.trim()));

    expect(named.length).toBeGreaterThan(3);
    expect(mute.map(({ outerHTML }) => outerHTML)).toEqual([]);
  });

  it('Then it shows no email address and no phone number', () => {
    expect(pageHtml(language)).not.toMatch(/mailto:|tel:|\+39|[\w.%-]+@[\w.-]+\.[a-z]{2,}/i);
  });

  it('Then it says once how long each job has lasted, the same way for the eyes and for the styles', () => {
    const jobs = [CURRENT_JOB, ...EARLIER_JOBS];
    const [years = 0, months = 0] = TEXTS[language]['tower.length'].match(/\d+/g)?.map(Number) ?? [];

    expect(valuesOf(page, '.tower li', 'style')).toEqual(jobs.map(job => `--months:${job.months}`));
    expect(years * 12 + months).toBe(CURRENT_JOB.months);
  });

  it('Then every problem has its story, and every line about the home its room', () => {
    const problems = valuesOf(page, '.lab input', 'value');
    const rooms = valuesOf(page, '.home li', 'class');

    expect(problems).toEqual(PROBLEMS.map(({ name }) => name));
    expect(rooms).toEqual([...ROOMS]);
    for (const problem of problems) {
      expect(page.querySelector(`.map .story.${problem}`), `the story of ${problem}`).not.toBeNull();
    }
    for (const room of rooms) {
      expect(page.querySelector(`.house .room.${room}`), `the room of ${room}`).not.toBeNull();
    }
  });
});

describe('Given the pages in the two languages', () => {
  it('Then they are the same page: only the words change', () => {
    const [english = [], italian] = LANGUAGES.map(language => skeletonOf(readPage(language)));

    expect(english.length).toBeGreaterThan(200);
    expect(italian).toEqual(english);
  });

  it('Then the flag of each one leads to the other', () => {
    expect(LANGUAGES.map(language => valuesOf(readPage(language), '.flag', 'href'))).toEqual([['/it/'], ['/']]);
    expect(LANGUAGES.map(language => valuesOf(readPage(language), '.flag', 'lang'))).toEqual([['it'], ['en']]);
    expect(LANGUAGES.map(language => valuesOf(readPage(language), '.flag', 'hreflang'))).toEqual([['it'], ['en']]);
  });

  it('Then every text is on the page, and every text of the page has a translation', () => {
    const used = new Set<string>();
    renderPage({
      language: 'en',
      assets: ASSETS,
      t: key => {
        used.add(key);
        return TEXTS.en[key];
      },
    });

    expect([...used].sort()).toEqual(Object.keys(TEXTS.en).sort());
  });
});
