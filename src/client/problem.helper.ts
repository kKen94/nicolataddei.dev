import { HOVER_DELAY } from '#constants';

import { animationsIn, playFrom } from './animation.helper.ts';
import { findElement, findElements } from './page.helper.ts';

/** Pointing at a problem is enough to pick it, and its story always plays from the start. */
export const startProblems = (): void => {
  const map = findElement('.map', SVGSVGElement);
  const tell = (): void => playFrom(animationsIn([map]), 0);

  for (const line of findElements('.lab label', HTMLLabelElement)) {
    const choice = findElement('input', HTMLInputElement, line);
    let wait: ReturnType<typeof setTimeout> | undefined;
    line.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType === 'mouse' && !choice.checked) {
        wait = setTimeout(() => {
          choice.checked = true;
          tell();
        }, HOVER_DELAY);
      }
    });
    line.addEventListener('pointerleave', () => clearTimeout(wait));
    choice.addEventListener('click', tell);
  }
};
