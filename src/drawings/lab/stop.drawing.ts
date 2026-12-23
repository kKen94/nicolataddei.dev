import { html, repeat } from '#helpers';
import type { Point, Translate } from '#models';

import { box, message, moving, word } from './pieces.drawing.ts';

/** How far a place of the queue is from Orders, above, and from Alerts, below. */
const fromOrders = (place: number): Point => ({ x: 71 - place * 38, y: -80 });
const TO_ALERTS = 110;

const waiting = (place: number, motion: string): string => message(571 + place * 38, 344, 28, 'f', motion);

/**
 * A service stops: its messages wait in the queue, the first ones go through when it comes back, and none is lost.
 *
 * @param t The texts.
 * @returns The story.
 */
export const stopStory = (t: Translate): string => html`
  <g ${moving('flash', { delay: 0.4, duration: 2.8 })}>
    ${box(560, 452, 164, 104, 'off')}${word(642, 511, t('map.stopped'), '')}
  </g>
  ${repeat(2, n => waiting(n, moving('come', { delay: 1.3 + n * 0.35, duration: 0.55, ...fromOrders(n) })))}
  ${repeat(2, n => {
    const place = n + 2;
    const start = fromOrders(place);
    return waiting(
      place,
      moving('through', { delay: 0.6 + n * 0.35, duration: 3.5, ...start, u: start.x, v: TO_ALERTS }),
    );
  })}
  <g ${moving('show', { delay: 3.1 })}>
    <path class="good" d="M757 492a16 16 0 1 0 6 13"/>
    <path class="t" d="m766 477-1 20-16-9z"/>
    ${word(755, 548, t('map.back'))}
  </g>`;
