import { END_MARGIN } from '#constants';

import { findElement, findElements } from './page.helper.ts';

/** The section being read: the last one that starts above the middle of the screen or, at the end of the page, the last. */
const sectionInView = (sections: readonly HTMLElement[]): string => {
  const atEnd = innerHeight + scrollY > document.documentElement.scrollHeight - END_MARGIN;
  const section = atEnd
    ? sections.at(-1)
    : sections.findLast(each => each.getBoundingClientRect().top < innerHeight / 2);
  return section?.id ?? '';
};

/** Makes the page in the other language open at the section being read. */
export const keepSectionOnLanguageChange = (): void => {
  const link = findElement('.flag', HTMLAnchorElement);
  const sections = findElements('main > [id]', HTMLElement);
  link.addEventListener('click', () => {
    link.hash = sectionInView(sections);
  });
};
