import { describe, expect, it } from 'vitest';

import { reserveBoldWidth } from '../../client/skill.helper.ts';
import { find, openPage } from '../_page.ts';

describe('Given the skills in bold', () => {
  it('Then each one gets a box of its own, with its place in the list, and the text reads the same', () => {
    openPage();
    const list = find('.skills dd strong');
    const text = list.textContent;

    reserveBoldWidth();

    const boxes = [...list.querySelectorAll('span')];
    expect(boxes.slice(0, 3).map(box => [box.dataset['word'], box.style.getPropertyValue('--n')])).toEqual([
      ['Serverless,', '0'],
      ['contract-first,', '1'],
      ['real time,', '2'],
    ]);
    expect(boxes.map(box => box.dataset['word']).join(' ')).toBe(text);
    expect(list.textContent).toBe(text);
  });
});
