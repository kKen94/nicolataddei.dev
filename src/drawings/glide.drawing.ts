import { artwork, circle, fixedNumber, html } from '#helpers';
import type { Point, Translate } from '#models';

/** The faces along the line, from sad to happy: where they are, how much they smile and their colour. */
const FACES = [
  { x: 34, y: 152, smile: -9, tone: 'm' },
  { x: 107, y: 140, smile: -4, tone: 't' },
  { x: 180, y: 98, smile: 1, tone: 'g' },
  { x: 253, y: 60, smile: 7, tone: 'o' },
  { x: 326, y: 36, smile: 12, tone: 's' },
] as const;

/** The handles of the curve keep it flat at the bottom and let it climb at the top. */
const curveBetween = (from: Point, to: Point): string => {
  const leaving = from.y - (from.y > 150 ? 0 : 8);
  const arriving = to.y + (to.y < 140 ? 8 : 4);
  return html`C${from.x + 36} ${leaving} ${to.x - 36} ${arriving} ${to.x} ${to.y}`;
};

const face = ({ x, y, smile, tone }: (typeof FACES)[number], n: number): string => {
  const mouth = y + 9 - smile / 2.4;
  const lips = `M${x - 9} ${fixedNumber(mouth, 1)}Q${x} ${fixedNumber(mouth + smile, 1)} ${x + 9} ${fixedNumber(mouth, 1)}`;
  return html`<g class="face" style="--n:${n}">
    ${circle(tone, x, y, 24)}${circle('i', x - 8, y - 5, 2.6)}${circle('i', x + 8, y - 5, 2.6)}
    <path d="${lips}"/></g>`;
};

/**
 * Five faces along a line that climbs, as a playlist of Glissando does.
 *
 * @param t The texts: the drawing has a line for screen readers.
 * @returns The SVG element.
 */
export const glideDrawing = (t: Translate): string => {
  const [first, ...others] = FACES;
  let from: Point = first;
  const curves = others.map(next => {
    const curve = curveBetween(from, next);
    from = next;
    return curve;
  });
  return artwork(
    { name: 'glide', width: 360, height: 190, label: t('glissando.drawing') },
    html`
      <path class="staff" d="M0 40H360M0 68H360M0 96H360M0 124H360M0 152H360"/>
      <path class="line" pathLength="100" d="M${first.x} ${first.y}${curves}"/>
      ${FACES.map(face)}`,
  );
};
