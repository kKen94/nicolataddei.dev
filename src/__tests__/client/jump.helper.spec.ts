import { beforeEach, describe, expect, it, vi } from 'vitest';

import { followJumps } from '../../client/jump.helper.ts';
import { find, openPage } from '../_page.ts';

describe('Given a visitor who follows a link inside the page', () => {
  const reached = vi.fn<(place: Element) => void>();

  beforeEach(() => {
    openPage();
    // jsdom has no layout, so it does not scroll: the test reads where the page would go.
    Element.prototype.scrollIntoView = function (this: Element) {
      reached(this);
    };
    followJumps();
  });

  it('Then the page goes to the section by itself', () => {
    find('nav a[href="#skills"]').click();

    expect(reached.mock.calls).toEqual([[find('#skills')]]);
  });

  it('Then the way back to the top, which is no section, leads to the start of the page', () => {
    find('nav a[href="#top"]').click();

    expect(reached.mock.calls).toEqual([[document.documentElement]]);
  });

  it.each(['ctrlKey', 'metaKey', 'shiftKey'])('Then with %s it opens elsewhere, and this page stays still', key => {
    find('nav a[href="#skills"]').dispatchEvent(new MouseEvent('click', { [key]: true, cancelable: true }));

    expect(reached).not.toHaveBeenCalled();
  });
});
