/**
 * The animations the styles gave to what is inside some elements. Transitions are left out: they follow the pointer.
 *
 * @param roots The elements.
 * @returns Their animations, the ones already finished included.
 */
export const animationsIn = (roots: readonly Element[]): CSSAnimation[] =>
  roots.flatMap(root => root.getAnimations({ subtree: true })).filter(animation => animation instanceof CSSAnimation);

/**
 * Plays some animations again from a moment.
 *
 * @param animations The animations.
 * @param from The moment, in milliseconds from when the styles started them.
 */
export const playFrom = (animations: readonly CSSAnimation[], from: number): void => {
  for (const animation of animations) {
    animation.currentTime = from;
    animation.play();
  }
};
