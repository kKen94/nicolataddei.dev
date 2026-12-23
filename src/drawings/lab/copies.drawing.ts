import { html, repeat } from '#helpers';

import { message, moving, word } from './pieces.drawing.ts';

/**
 * Two databases must agree: every change flows from one to the other.
 *
 * @returns The story.
 */
export const copiesStory = (): string => html`
  <path ${moving('good grow', { delay: 0.2, duration: 0.8 })} pathLength="100" d="M880 274V446"/>
  ${word(904, 366, 'Kafka', 'pale start')}
  ${repeat(3, n => message(868, 424, 24, 'f', moving('pass', { delay: 0.6 + n * 0.32, duration: 0.9, y: -160 })))}
  ${repeat(3, n =>
    message(868, 396 - n * 46, 24, 'f', moving('come', { delay: 1.6 + n * 0.28, duration: 0.7, y: n * 46 - 132 })),
  )}`;
