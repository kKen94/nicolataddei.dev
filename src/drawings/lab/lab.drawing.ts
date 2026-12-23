import { PROBLEMS } from '#constants';
import { html } from '#helpers';
import type { ProblemName, Translate } from '#models';

import { computeStory } from './compute.drawing.ts';
import { copiesStory } from './copies.drawing.ts';
import { crowdStory } from './crowd.drawing.ts';
import { designStory } from './design.drawing.ts';
import { dropStory } from './drop.drawing.ts';
import { floodStory } from './flood.drawing.ts';
import { lostStory } from './lost.drawing.ts';
import { stopStory } from './stop.drawing.ts';
import { systemDrawing } from './system.drawing.ts';

/** What happens at each problem. A problem without its story does not compile. */
const STORIES: Readonly<Record<ProblemName, (t: Translate) => string>> = {
  drop: dropStory,
  flood: floodStory,
  crowd: crowdStory,
  stop: stopStory,
  compute: computeStory,
  design: designStory,
  copies: copiesStory,
  lost: lostStory,
};

/**
 * A whole system, and what happens in it when each problem comes up. The styles show one story at a time, the one of
 * the choice picked beside the map (lab.css), so the drawing works without the script.
 *
 * @param t The texts.
 * @returns The SVG element.
 */
export const labDrawing = (t: Translate): string => html`
  <svg class="map" viewBox="0 0 960 604" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g class="world">
      ${systemDrawing(t)}
      ${PROBLEMS.map(({ name }) => html`<g class="story ${name}">${STORIES[name](t)}</g>`)}
    </g>
  </svg>`;
