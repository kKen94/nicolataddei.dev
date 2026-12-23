import { animationsIn, playFrom } from './animation.helper.ts';
import { findElements } from './page.helper.ts';

/** The moment the first animation of a room starts: the rooms light up one after the other. */
const startOf = (animations: readonly CSSAnimation[]): number =>
  Math.min(...animations.map(({ effect }) => effect?.getTiming().delay ?? 0));

/** Pointing at a line about the home plays its room again. The styles light the room alone (home.css). */
export const startRooms = (): void => {
  for (const line of findElements('.home li', HTMLElement)) {
    line.addEventListener('pointerenter', () => {
      const animations = animationsIn(findElements(`.room.${line.className}`, SVGElement));
      playFrom(animations, startOf(animations));
    });
  }
};
