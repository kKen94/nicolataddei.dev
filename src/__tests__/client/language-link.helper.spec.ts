import { beforeEach, describe, expect, it, vi } from 'vitest';

import { keepSectionOnLanguageChange } from '../../client/language-link.helper.ts';
import { find, openPage } from '../_page.ts';

/** Where the top of each section is on the screen, for who has scrolled down to a point of the page. */
const scrollTo = (tops: Readonly<Record<string, number>>, scrolled: number): void => {
  for (const [id, top] of Object.entries(tops)) {
    vi.spyOn(find(`#${id}`), 'getBoundingClientRect').mockReturnValue({ top } as DOMRect);
  }
  vi.stubGlobal('scrollY', scrolled);
  vi.stubGlobal('innerHeight', 800);
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 8000 });
};

const followFlag = (): string => {
  const flag = find('.flag');
  // jsdom does not navigate: the test reads where the link leads.
  flag.addEventListener('click', event => event.preventDefault());
  flag.click();
  const { pathname, hash } = new URL(flag.getAttribute('href') ?? '', location.href);
  return pathname + hash;
};

describe('Given somebody who changes language halfway through the page', () => {
  const tops = { systems: -3000, experience: -1200, projects: 390, home: 1500, skills: 3000, contact: 4000 };

  beforeEach(() => {
    openPage();
    keepSectionOnLanguageChange();
  });

  it('Then the other page opens at the section in the middle of the screen', () => {
    scrollTo(tops, 3000);

    expect(followFlag()).toBe('/it/#projects');
  });

  it('Then a section that has not reached the middle does not count yet', () => {
    scrollTo({ ...tops, projects: 410 }, 3000);

    expect(followFlag()).toBe('/it/#experience');
  });

  it('Then at the end of the page it is the last section, even if it is short', () => {
    scrollTo({ ...tops, contact: 600 }, 7197);

    expect(followFlag()).toBe('/it/#contact');
  });

  it('Then on the first screen the other page opens from the top', () => {
    scrollTo({ systems: 900, experience: 2000, projects: 3000, home: 4000, skills: 5000, contact: 6000 }, 0);

    expect(followFlag()).toBe('/it/');
  });
});
