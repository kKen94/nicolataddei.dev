import { circle, compactNumber, html, rectangle } from '#helpers';
import type { Motion } from '#models';

const inUnit = (name: string, value: number | undefined, unit: string): string =>
  value ? `;--${name}:${compactNumber(value)}${unit}` : '';

/**
 * The attributes of a piece that moves: its kind picks the animation, and the variables time it (motion.css).
 *
 * @param kind The classes, such as `good grow`.
 * @param motion When it starts, how long it lasts and from where it comes.
 * @returns The `class` and `style` attributes.
 */
export const moving = (kind: string, { delay = 0, duration, x, y, u, v }: Motion = {}): string => {
  const steps = [inUnit('x', x, 'px'), inUnit('y', y, 'px'), inUnit('u', u, 'px'), inUnit('v', v, 'px')].join('');
  return `class="${kind}" style="--d:${compactNumber(delay)}s${inUnit('t', duration, 's')}${steps}"`;
};

/** A word of the map. The styles centre it and make it dark; `pale`, `start`, `end` and `small` change that. */
export const word = (x: number, y: number, text: string, kind = 'pale'): string =>
  html`<text class="${kind}" x="${x}" y="${y}">${text}</text>`;

/** A box with the round corners of every service. */
export const box = (x: number, y: number, width: number, height: number, tone: string): string =>
  rectangle(tone, x, y, width, height, 15);

/** A message, a small square that moves. */
export const message = (x: number, y: number, size: number, tone: string, motion: string): string =>
  html`<g ${motion}>${rectangle(tone, x, y, size, size, size / 4)}</g>`;

/** A red cross on what breaks. */
export const cross = (x: number, y: number, motion: string): string =>
  html`<g ${motion}>${circle('b', x, y, 14)}<path class="x" d="M${x - 5} ${y - 5}l10 10m0-10-10 10"/></g>`;

/** The services of the map. The story of the lost environment draws each one twice: as a plan, then built. */
export const gateway = (tone: string, kind = ''): string =>
  box(356, 160, 120, 410, tone) + word(416, 372, 'Gateway', kind);

export const orders = (name: string, tone: string, kind = ''): string =>
  box(560, 160, 164, 104, tone) + word(642, 219, name, kind);

export const alerts = (name: string, tone: string, kind = ''): string =>
  box(560, 452, 164, 104, tone) + word(642, 511, name, kind);

export const queue = (tone: string): string => box(560, 326, 164, 64, tone);

export const database = (y: number, name: string, tone: string, kind = ''): string => html`
  <path class="${tone}" d="M810 ${y + 18}v88a70 18 0 0 0 140 0v-88z"/>
  <ellipse class="${tone} lid" cx="880" cy="${y + 18}" rx="70" ry="18"/>
  ${word(880, y + 82, name, kind)}`;
