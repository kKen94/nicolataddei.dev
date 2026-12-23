import { circle, html, rectangle, repeat } from '#helpers';
import type { Translate } from '#models';

import { box, moving, word } from './pieces.drawing.ts';

/** The way of the other users, which stays free. */
const ASIDE = 'M186 119C276 119 270 212 356 212';
const TO_ORDERS = 'M476 212H560';

/**
 * One user asks too much: the requests stop at the gateway with a 429, and everybody else goes on.
 *
 * @param t The texts.
 * @returns The story.
 */
export const floodStory = (t: Translate): string => html`
  ${box(50, 84, 136, 70, 'p')}${word(118, 126, t('map.others'), '')}
  <path class="good" d="${ASIDE}${TO_ORDERS}"/>
  <path class="bad" d="M214 262H356"/>
  <path class="pulse lit" style="--n:1" pathLength="100" d="${ASIDE}"/>
  <path class="pulse lit" style="--n:7" pathLength="100" d="${TO_ORDERS}"/>
  ${repeat(7, n => {
    const motion = moving('come', { delay: 0.1 + n * 0.12, duration: 0.6, x: n * 18 - 122 });
    return html`<g ${motion}>${circle('b', 343 - n * 18, 262, 8)}</g>`;
  })}
  <g ${moving('show', { delay: 1.3 })}>${rectangle('b', 256, 286, 58, 30, 15)}${word(285, 307, '429', 'small')}</g>`;
