import { findElements } from './page.helper.ts';

/**
 * Makes sure that a link inside the page gets where it leads.
 *
 * Chrome forgets the jump of a link chosen from the keyboard while the page is still moving to another place: the
 * address changes, but the page goes on to where it was going. So the page also scrolls by itself.
 */
export const followJumps = (): void => {
  for (const link of findElements('a[href^="#"]', HTMLAnchorElement)) {
    link.addEventListener('click', ({ ctrlKey, metaKey, shiftKey }) => {
      // With one of these keys the link opens somewhere else, and this page stays where it is.
      if (ctrlKey || metaKey || shiftKey) {
        return;
      }
      const place = document.getElementById(link.hash.slice(1)) ?? document.documentElement;
      place.scrollIntoView();
    });
  }
};
