import { OWN_PLAY, REWIND_RATE, START_LINE } from '#constants';

import { animationsIn } from './animation.helper.ts';
import { findElements } from './page.helper.ts';

const playAt = (animations: readonly CSSAnimation[], rate: number): Promise<Animation[]> =>
  Promise.all(
    animations.map(animation => {
      animation.playbackRate = rate;
      animation.play();
      return animation.finished;
    }),
  );

/** Rewinds a drawing and plays it again, only when it is at rest. */
const replay = async (tile: HTMLElement): Promise<void> => {
  const animations = animationsIn([tile]).filter(
    ({ effect }) => effect instanceof KeyframeEffect && effect.target !== tile,
  );
  if (animations.length === 0 || animations.some(({ playState }) => playState !== 'finished')) {
    return;
  }
  try {
    await playAt(animations, REWIND_RATE);
    await playAt(animations, 1);
  } catch {
    // The drawing was hidden halfway: its animations are cancelled, and there is nothing left to play.
  }
};

/**
 * Plays each drawing once, when it comes into view, and again when the pointer enters its tile. For who prefers less
 * motion it does nothing, and the drawings stay as the page has them, complete.
 *
 * @param onSeen What else to do when a tile comes into view.
 */
export const playDrawings = (onSeen: (tile: Element) => void): void => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  document.documentElement.classList.add('motion');
  const observer = new IntersectionObserver(
    entries => {
      for (const { target } of entries.filter(({ isIntersecting }) => isIntersecting)) {
        observer.unobserve(target);
        target.classList.add('seen');
        onSeen(target);
      }
    },
    { rootMargin: START_LINE },
  );
  for (const tile of findElements('[data-play]', HTMLElement)) {
    observer.observe(tile);
    if (!tile.matches(OWN_PLAY)) {
      tile.addEventListener('pointerenter', () => void replay(tile));
    }
  }
};
