import {
  BIG_END,
  LEVER_RING,
  OUTLINE,
  QUARTER_TURN,
  REACH,
  SMALL_END_BOX,
  SMALL_END_RADIUS,
  VALUE_LIFT,
} from '#constants';
import type { Point, SparePartLines } from '#models';

import { fixedNumber } from './number.helper.ts';

/** The point at a distance from another, in a direction. */
const pointAt = (from: Point, distance: number, angle: number): Point => ({
  x: from.x + distance * Math.cos(angle),
  y: from.y + distance * Math.sin(angle),
});

const writePoint = ({ x, y }: Point): string => `${fixedNumber(x, 1)} ${fixedNumber(y, 1)}`;

const line = (from: Point, to: Point): string => `M${writePoint(from)}L${writePoint(to)}`;

const ring = ({ x, y }: Point): string => {
  const arc = `a${LEVER_RING} ${LEVER_RING} 0 1 0`;
  return `M${writePoint({ x: x - LEVER_RING, y })}${arc} ${2 * LEVER_RING} 0${arc}-${2 * LEVER_RING} 0`;
};

/** A place where the outline passes from a circle to a curve, with its two levers, which lie on the tangent. */
const shoulder = (
  centre: Point,
  radius: number,
  angle: number,
  lever: number,
): Record<'at' | 'out' | 'into', Point> => {
  const at = pointAt(centre, radius, angle);
  return { at, out: pointAt(at, lever, angle + QUARTER_TURN), into: pointAt(at, -lever, angle + QUARTER_TURN) };
};

/**
 * Keeps the small end where the whole part still fits its sheet.
 *
 * @param point Where somebody wants to take it.
 * @returns The nearest place it can go.
 */
export const keepOnSheet = ({ x, y }: Point): Point => ({
  x: Math.min(SMALL_END_BOX.right, Math.max(SMALL_END_BOX.left, x)),
  y: Math.min(SMALL_END_BOX.bottom, Math.max(SMALL_END_BOX.top, y)),
});

/**
 * Draws the spare part from its two centres. The page draws it once with this, and the browser again with the same
 * code at every move, so the two always agree.
 *
 * @param smallEnd The centre that moves.
 * @returns The lines of the part, its axes and its measure.
 */
export const sparePartLines = (smallEnd: Point): SparePartLines => {
  const angle = Math.atan2(smallEnd.y - BIG_END.y, smallEnd.x - BIG_END.x);
  const distance = Math.hypot(smallEnd.x - BIG_END.x, smallEnd.y - BIG_END.y);
  const [up, down] = [angle - QUARTER_TURN, angle + QUARTER_TURN];

  // The outline goes around the part: out of the big end, around the small one, and back.
  const lever = distance * OUTLINE.leverShare;
  const leaveBig = shoulder(BIG_END, BIG_END.radius, angle - OUTLINE.bigShoulder, lever);
  const reachSmall = shoulder(smallEnd, SMALL_END_RADIUS, angle - OUTLINE.smallShoulder, lever);
  const leaveSmall = shoulder(smallEnd, SMALL_END_RADIUS, angle + OUTLINE.smallShoulder, lever);
  const reachBig = shoulder(BIG_END, BIG_END.radius, angle + OUTLINE.bigShoulder, lever);

  const from = pointAt(BIG_END, REACH.measure, up);
  const to = pointAt(smallEnd, REACH.measure, up);
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  const degrees = fixedNumber((angle * 180) / Math.PI, 1);

  return {
    outline:
      `M${writePoint(leaveBig.at)}C${writePoint(leaveBig.out)} ${writePoint(reachSmall.into)} ${writePoint(reachSmall.at)}` +
      `A${SMALL_END_RADIUS} ${SMALL_END_RADIUS} 0 1 1 ${writePoint(leaveSmall.at)}` +
      `C${writePoint(leaveSmall.out)} ${writePoint(reachBig.into)} ${writePoint(reachBig.at)}` +
      `A${BIG_END.radius} ${BIG_END.radius} 0 1 1 ${writePoint(leaveBig.at)}z`,
    axes:
      line(pointAt(BIG_END, -REACH.bigAxis.along, angle), pointAt(smallEnd, REACH.smallAxis.along, angle)) +
      line(pointAt(BIG_END, REACH.bigAxis.across, up), pointAt(BIG_END, REACH.bigAxis.across, down)) +
      line(pointAt(smallEnd, REACH.smallAxis.across, up), pointAt(smallEnd, REACH.smallAxis.across, down)),
    limits:
      line(pointAt(BIG_END, REACH.bigAxis.along, up), pointAt(BIG_END, REACH.limit, up)) +
      line(pointAt(smallEnd, REACH.smallAxis.along, up), pointAt(smallEnd, REACH.limit, up)),
    measure: line(from, to),
    levers: line(leaveBig.at, leaveBig.out) + line(reachSmall.at, reachSmall.into),
    ends: ring(leaveBig.out) + ring(reachSmall.into),
    value: `translate(${writePoint(middle)}) rotate(${degrees}) translate(0 -${VALUE_LIFT})`,
    knob: `translate(${writePoint(smallEnd)})`,
    distance: Math.round(distance),
  };
};
