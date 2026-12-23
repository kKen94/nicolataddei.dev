import { findElements } from './page.helper.ts';

/** Gives each skill in bold a box as wide as its heaviest weight, so the lines hold still while the weight grows. */
export const reserveBoldWidth = (): void => {
  for (const list of findElements('.skills dd strong', HTMLElement)) {
    const boxes = list.textContent.split(/(?<=,) /).map((word, n) => {
      const box = document.createElement('span');
      box.textContent = word;
      box.dataset['word'] = word;
      box.style.setProperty('--n', String(n));
      return box;
    });
    list.replaceChildren(...boxes.flatMap((box, n) => (n > 0 ? [' ', box] : [box])));
  }
};
