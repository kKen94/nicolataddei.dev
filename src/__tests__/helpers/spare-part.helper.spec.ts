import { describe, expect, it } from 'vitest';

import { BIG_END, SMALL_END_BOX, SMALL_END_RADIUS, SMALL_END_REST } from '#constants';
import { keepOnSheet, sparePartLines } from '#helpers';
import type { Point } from '#models';

/** The sheet the part is drawn on: the viewBox of its drawing (spare-part.drawing.ts). */
const SHEET = { width: 520, height: 262 };

/** The pairs of numbers of a path or a transform: its lengths, without the flags of the arcs. */
const pointsOf = (path: string): Point[] =>
  path
    .replace(/A\S+ \S+ 0 1 1 /g, 'A')
    .split(/[A-Za-z(), ]+/)
    .filter(Boolean)
    .map(Number)
    .reduce<Point[]>((points, value, n, all) => (n % 2 ? [...points, { x: all[n - 1] ?? 0, y: value }] : points), []);

const distance = (from: Point, to: Point): number => Math.hypot(to.x - from.x, to.y - from.y);

/** How far from a right angle two lines are, from 0. */
const skew = ([a, b]: readonly [Point, Point], [c, d]: readonly [Point, Point]): number =>
  Math.abs((b.x - a.x) * (d.x - c.x) + (b.y - a.y) * (d.y - c.y)) / (distance(a, b) * distance(c, d));

const { left, right, top, bottom } = SMALL_END_BOX;
const PLACES: [name: string, place: Point][] = [
  ['at rest', SMALL_END_REST],
  ['at the top left', { x: left, y: top }],
  ['at the top right', { x: right, y: top }],
  ['at the bottom left', { x: left, y: bottom }],
  ['at the bottom right', { x: right, y: bottom }],
  ['level with the big end', { x: right, y: BIG_END.y }],
];

describe.each(PLACES)('Given the spare part with its small end %s', (_, smallEnd) => {
  const lines = sparePartLines(smallEnd);
  const [leaveBig, leverOut, leverInto, reachSmall, leaveSmall, , , reachBig, close] = pointsOf(lines.outline);

  it('Then its outline touches the two circles, and closes where it starts', () => {
    expect(distance(BIG_END, leaveBig ?? BIG_END)).toBeCloseTo(BIG_END.radius, 0);
    expect(distance(smallEnd, reachSmall ?? smallEnd)).toBeCloseTo(SMALL_END_RADIUS, 0);
    expect(distance(smallEnd, leaveSmall ?? smallEnd)).toBeCloseTo(SMALL_END_RADIUS, 0);
    expect(distance(BIG_END, reachBig ?? BIG_END)).toBeCloseTo(BIG_END.radius, 0);
    expect(close).toEqual(leaveBig);
  });

  it('Then the number stands halfway along its measure', () => {
    const [from = smallEnd, to = smallEnd] = pointsOf(lines.measure);
    const [place = smallEnd] = pointsOf(lines.value);

    expect(place.x).toBeCloseTo((from.x + to.x) / 2, 0);
    expect(place.y).toBeCloseTo((from.y + to.y) / 2, 0);
  });

  it('Then its curves leave the circles without a corner: each lever is square to the radius', () => {
    const levers = [
      [BIG_END, leaveBig, leverOut],
      [smallEnd, reachSmall, leverInto],
    ] as const;

    for (const [centre, touch = centre, tip = centre] of levers) {
      expect(skew([centre, touch], [touch, tip])).toBeCloseTo(0, 1);
    }
  });

  it('Then its measure is as long as the distance between the two centres, and parallel to it', () => {
    const [from = BIG_END, to = BIG_END] = pointsOf(lines.measure);

    expect(distance(from, to)).toBeCloseTo(distance(BIG_END, smallEnd), 0);
    expect(lines.distance).toBe(Math.round(distance(BIG_END, smallEnd)));
    expect((to.x - from.x) / (smallEnd.x - BIG_END.x)).toBeCloseTo(1, 1);
    expect(to.y - from.y).toBeCloseTo(smallEnd.y - BIG_END.y, 0);
  });

  it('Then everything stays on the sheet', () => {
    const drawn = [lines.outline, lines.axes, lines.limits, lines.measure, lines.levers].flatMap(pointsOf);

    expect(drawn.length).toBeGreaterThan(20);
    for (const { x, y } of drawn) {
      expect(x, `${x} is off the sheet`).toBeGreaterThanOrEqual(0);
      expect(x, `${x} is off the sheet`).toBeLessThanOrEqual(SHEET.width);
      expect(y, `${y} is off the sheet`).toBeGreaterThanOrEqual(0);
      expect(y, `${y} is off the sheet`).toBeLessThanOrEqual(SHEET.height);
    }
  });
});

describe('Given somebody who drags the small end off the sheet', () => {
  it.each([
    [
      { x: -50, y: 150 },
      { x: 300, y: 150 },
    ],
    [
      { x: 900, y: -900 },
      { x: 440, y: 120 },
    ],
    [
      { x: 350, y: 999 },
      { x: 350, y: 208 },
    ],
    [
      { x: 350, y: 150 },
      { x: 350, y: 150 },
    ],
  ])('Then from %o it goes to %o, the nearest place on it', (wanted, reached) => {
    expect(keepOnSheet(wanted)).toEqual(reached);
  });
});
