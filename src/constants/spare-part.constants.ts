import type { Point } from '#models';

export const QUARTER_TURN = Math.PI / 2;

/** The big end of the spare part, which holds still, with its hole. */
export const BIG_END = { x: 140, y: 164, radius: 72, bore: 32 } as const;

/** The radius of the small end, the one that moves. */
export const SMALL_END_RADIUS = 40;

/** Where the small end stands until somebody moves it. */
export const SMALL_END_REST: Point = { x: 372, y: 138 };

/** How far the small end can go: beyond this box the part would leave its sheet. */
export const SMALL_END_BOX = { left: 300, right: 440, top: 120, bottom: 208 } as const;

/** How far an arrow key moves the small end. */
export const SMALL_END_KEYS: Readonly<Record<string, Point>> = {
  ArrowLeft: { x: -8, y: 0 },
  ArrowRight: { x: 8, y: 0 },
  ArrowUp: { x: 0, y: -8 },
  ArrowDown: { x: 0, y: 8 },
};

/** The round trip that shows that the part moves: how long it lasts, in milliseconds, and how far it goes. */
export const SMALL_END_TOUR = { duration: 3600, x: 56, y: 34 } as const;

/**
 * How the outline is made: how far from the line between the centres, in radians, it leaves the big end and reaches the
 * small one, and how long its levers are, as a share of the distance.
 */
export const OUTLINE = { bigShoulder: 1.12, smallShoulder: 1.72, leverShare: 0.27 } as const;

/** The radius of the ring at the tip of a lever. */
export const LEVER_RING = 5;

/** How far from its centre each line of the drawing goes: the axes, along the part and across it, and the measure. */
export const REACH = {
  bigAxis: { along: 90, across: 88 },
  smallAxis: { along: 58, across: 54 },
  measure: 104,
  /** The two lines that carry the measure go a little beyond it. */
  limit: 112,
} as const;

/** How far above its line the number of the measure stands. */
export const VALUE_LIFT = 9;

/** The lines of the part that change when its small end moves: each one is the class of its path. */
export const MOVING_LINES = ['outline', 'axes', 'limits', 'measure', 'levers', 'ends'] as const;
