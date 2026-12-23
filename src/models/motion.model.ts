/** How a piece of a story moves. The styles turn these into an animation (motion.css). */
export interface Motion {
  /** The seconds before it starts. */
  readonly delay?: number;
  /** The seconds it lasts, when they are not the usual half a second. */
  readonly duration?: number;
  /** How far it starts from its place. */
  readonly x?: number;
  readonly y?: number;
  /** How far from its place it ends, for a piece that only goes through. */
  readonly u?: number;
  readonly v?: number;
}
