import { artwork, html, rectangle, repeat } from '#helpers';

/** The four parts of an app, each with its colour and its place. */
const PARTS = [
  ['t', 12, 12],
  ['w', 62, 12],
  ['g', 12, 72],
  ['i', 62, 72],
] as const;

/** Where the template stands: every app starts from there. */
const TEMPLATE = { x: 8, y: 28 } as const;

/** The size of an app next to the template it comes from. The styles start it from the inverse (motion.css). */
const COPY_SCALE = 0.46;

const app = (x: number, y: number, scale: number): string => html`
  ${rectangle('s', x, y, 116 * scale, 134 * scale, 13 * scale)}
  ${PARTS.map(([tone, dx, dy]) => rectangle(tone, x + dx * scale, y + dy * scale, 42 * scale, 50 * scale, 8 * scale))}`;

const copy = (n: number): string => {
  const x = 164 + (n % 3) * 67;
  const y = 28 + Math.floor(n / 3) * 72.4;
  const start = html`--x:${TEMPLATE.x - x}px;--y:${TEMPLATE.y - y}px`;
  return html`<g class="copy" style="--n:${n};${start}">${app(x, y, COPY_SCALE)}</g>`;
};

/**
 * A template, and the six apps that come out of it.
 *
 * @returns The SVG element.
 */
export const templateDrawing = (): string =>
  artwork(
    { name: 'template', width: 360, height: 190 },
    html`${repeat(6, copy)}<g>${app(TEMPLATE.x, TEMPLATE.y, 1)}</g>`,
  );
