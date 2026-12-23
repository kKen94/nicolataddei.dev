import { html, repeat } from '#helpers';
import type { Translate } from '#models';

import { cross, message, moving, word } from './pieces.drawing.ts';

/**
 * The connection drops: the page comes back with a one-time ticket, and the messages it missed reach the chart.
 *
 * @param t The texts.
 * @returns The story.
 */
export const dropStory = (t: Translate): string => html`
  <path ${moving('good gone', { delay: 0.9 })} d="M214 380H356"/>
  ${message(274, 369, 22, 'f', moving('pass', { delay: 0.1, duration: 0.8, x: 62 }))}
  <path ${moving('bad show', { delay: 0.9 })} d="M214 380h42M356 380h-42"/>
  ${cross(285, 380, moving('show', { delay: 0.9 }))}
  <path ${moving('good grow', { delay: 1.9, duration: 0.7 })} pathLength="100" d="M214 420H356"/>
  <g ${moving('come', { delay: 2.1, duration: 0.8, x: -76 })}>
    <path class="f" d="M298 407h44v8a5 5 0 0 0 0 10v8h-44v-8a5 5 0 0 0 0-10z"/>
  </g>
  <g ${moving('show', { delay: 2.1 })}>${word(285, 460, t('map.ticket'))}</g>
  ${repeat(3, n =>
    message(
      120 + n * 26,
      216,
      20,
      's',
      moving('come', { delay: 3 + n * 0.16, duration: 0.7, x: 200 - n * 26, y: 194 }),
    ),
  )}`;
