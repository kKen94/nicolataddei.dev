import { translator } from '#helpers';
import type { Language, PageAssets } from '#models';
import { renderPage } from '#page';

/** The files of a page under test: each name says what it is, so a test can tell them apart. */
export const ASSETS: PageAssets = {
  styles: '/assets/styles.css',
  script: '/assets/script.js',
  font: '/assets/font.woff2',
  icon: '/assets/icon.svg',
  iconPicture: '/assets/icon.png',
  portrait: '/assets/portrait.webp',
  preview: '/assets/preview.jpg',
};

/**
 * The page, as the build writes it.
 *
 * @param language Its language.
 * @returns The HTML.
 */
export const pageHtml = (language: Language): string =>
  renderPage({ language, t: translator(language), assets: ASSETS });

/**
 * Reads the page into a document of its own: no script runs, and no file is asked for.
 *
 * @param language Its language.
 * @returns The document.
 */
export const readPage = (language: Language): Document =>
  new DOMParser().parseFromString(pageHtml(language), 'text/html');

/**
 * Opens the page in the document of the test, where the browser code looks for it. The browser code is tested on the
 * real page: a class the page loses makes its test fail.
 *
 * @param language Its language.
 */
export const openPage = (language: Language = 'en'): void => {
  document.replaceChildren(document.adoptNode(readPage(language).documentElement));
};

/**
 * The element a test works on.
 *
 * @param selector Its selector.
 * @returns The element; the test fails when it is missing.
 */
export const find = (selector: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) {
    throw new Error(`The page under test has no ${selector}`);
  }
  return element;
};
