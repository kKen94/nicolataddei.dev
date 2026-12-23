import type { Artwork } from '#models';

import { html } from './html.helper.ts';

/**
 * Draws a piece a number of times.
 *
 * @param count How many times.
 * @param draw Draws one, from its number, which starts at 0.
 * @returns The pieces, in order.
 */
export const repeat = (count: number, draw: (n: number) => string): string[] =>
  Array.from({ length: count }, (_, n) => draw(n));

/** A rectangle with round corners. The tone is the class that gives it its colour (drawings.css). */
export const rectangle = (tone: string, x: number, y: number, width: number, height: number, radius: number): string =>
  html`<rect class="${tone}" x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}"/>`;

/** A circle. The tone is the class that gives it its colour (drawings.css). */
export const circle = (tone: string, x: number, y: number, radius: number): string =>
  html`<circle class="${tone}" cx="${x}" cy="${y}" r="${radius}"/>`;

/**
 * The frame of a small illustration.
 *
 * @param artwork Its class, its size and how it is read aloud.
 * @param body What it shows.
 * @returns The SVG element.
 */
export const artwork = ({ name, width, height, label, align }: Artwork, body: string): string => {
  const placed = align ? ` preserveAspectRatio="${align}"` : '';
  const read = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return html`<svg class="art ${name}" viewBox="0 0 ${width} ${height}"${placed} ${read}>${body}</svg>`;
};
