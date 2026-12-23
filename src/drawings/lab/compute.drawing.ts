import { html, repeat } from '#helpers';

import { moving } from './pieces.drawing.ts';

/** A cell of the calculation, which the worker finishes one after the other. */
const cell = (n: number): string => {
  const x = 136 + (n % 3) * 20;
  const y = 520 + Math.floor(n / 3) * 20;
  const motion = moving('tint', { delay: 2 + n * 0.11, duration: 0.3 });
  return html`<rect ${motion} x="${x}" y="${y}" width="17" height="17" rx="4.5"/>`;
};

/**
 * Too much to compute: the page is stuck, then a worker takes the calculation and the chart gets its last bar.
 *
 * @returns The story.
 */
export const computeStory = (): string => html`
  <g ${moving('flash', { duration: 1.5 })}><path fill="#fbeed5" opacity="0.8" d="M14 252h188v184H14z"/></g>
  <g ${moving('slide', { delay: 1.1, duration: 0.9, x: -56, y: -180 })}>${repeat(9, cell)}</g>
  <rect ${moving('rise-up', { delay: 3.1, duration: 0.7 })} x="168" y="296" width="24" height="132" rx="5"/>`;
