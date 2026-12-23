import { circle, html, repeat } from '#helpers';
import type { Translate } from '#models';

import { cross, moving, word } from './pieces.drawing.ts';

/** Who wrote each change: a person and an AI agent. */
const AUTHORS = [
  html`${circle('i', 27, 26, 7.5)}<path class="i" d="M13 52a14 13 0 0 1 28 0z"/>`,
  html`<path class="i" d="M27 16c2 13 5 16 18 18-13 2-16 5-18 18-2-13-5-16-18-18 13-2 16-5 18-18z"/>`,
] as const;

const change = (author: string, n: number): string => html`
  <g ${moving('come', { delay: 0.1 + (1 - n) * 0.25, duration: 0.8, x: -130 })}>
    <g transform="translate(${400 + n * 72} 50)">
      <path class="p" d="M8 0h32l14 14v44a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8z"/>${author}
    </g>
  </g>`;

/**
 * Someone ignores the design: the architecture tests close the arch of the build, and neither change goes through.
 *
 * @param t The texts.
 * @returns The story.
 */
export const designStory = (t: Translate): string => html`
  ${word(463, 32, t('map.rules'))}
  <path ${moving('b show', { delay: 0.95 })} d="M608 118V90a34 34 0 0 1 68 0v28z"/>
  ${AUTHORS.map(change)}
  ${repeat(AUTHORS.length, n => cross(454 + n * 72, 114, moving('show', { delay: 1.3 - n * 0.15 })))}`;
