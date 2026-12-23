import { artwork, fixedNumber, html } from '#helpers';

const CENTRE = { x: 120, y: 122 } as const;
const OUTER_RADIUS = 112;
const INNER_RADIUS = 62;

/** The stones of the arch, in the order they are laid: from the two piers up to the keystone, which holds them all. */
const LAYING_ORDER = [0, 2, 4, 6, 5, 3, 1] as const;
const KEYSTONE = 3;

/** The degrees a stone takes, and the gap that keeps it apart from the next. */
const STONE_ANGLE = 180 / LAYING_ORDER.length;
const GAP_ANGLE = 1.6;

/** How far from its place a stone starts, along its radius. */
const LAYING_DISTANCE = 34;

const radians = (degrees: number): number => (degrees * Math.PI) / 180;

/** A corner of a stone. The angles go up from the right pier, while the drawing's y goes down. */
const corner = (radius: number, angle: number): string =>
  `${fixedNumber(CENTRE.x + radius * Math.cos(angle), 1)} ${fixedNumber(CENTRE.y - radius * Math.sin(angle), 1)}`;

const stone = (turn: number, place: number): string => {
  const left = radians(180 - place * STONE_ANGLE - GAP_ANGLE / 2);
  const right = radians(180 - (place + 1) * STONE_ANGLE + GAP_ANGLE / 2);
  const middle = (left + right) / 2;
  const x = fixedNumber(LAYING_DISTANCE * Math.cos(middle), 0);
  const y = fixedNumber(-LAYING_DISTANCE * Math.sin(middle), 0);
  const outer = `M${corner(OUTER_RADIUS, left)}A${OUTER_RADIUS} ${OUTER_RADIUS} 0 0 1 ${corner(OUTER_RADIUS, right)}`;
  const inner = `L${corner(INNER_RADIUS, right)}A${INNER_RADIUS} ${INNER_RADIUS} 0 0 0 ${corner(INNER_RADIUS, left)}Z`;
  const tone = place === KEYSTONE ? 'key' : 's';
  return html`<path class="${tone}" style="--n:${turn};--x:${x}px;--y:${y}px" d="${outer}${inner}"/>`;
};

/**
 * An arch that is built stone by stone: the first drawing of the page.
 *
 * @returns The SVG element.
 */
export const archDrawing = (): string =>
  artwork(
    { name: 'arch', width: 240, height: 172, align: 'xMaxYMin' },
    html`<path class="pier s" d="M8 126H58V172H8zM182 126H232V172H182z"/>${LAYING_ORDER.map(stone)}`,
  );
