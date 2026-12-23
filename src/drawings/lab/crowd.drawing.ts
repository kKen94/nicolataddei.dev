import { circle, html, repeat } from '#helpers';
import type { Point, Translate } from '#models';

import { moving, word } from './pieces.drawing.ts';

const PEOPLE = 32;
const PEOPLE_IN_ROW = 8;
const PERSON_TONES = 'pfs';

const FUNCTIONS = 35;
const FUNCTIONS_IN_ROW = 5;
const FUNCTION_STEP = 58;
const FIRST_FUNCTION: Point = { x: 502, y: 160 };

/** The places of a grid, row by row. */
const grid = (count: number, inRow: number, at: (column: number, row: number) => Point): Point[] =>
  Array.from({ length: count }, (_, n) => at(n % inRow, Math.floor(n / inRow)));

/** People come in no order: this one looks random and never changes, so the page is the same at every build. */
const arrival = ({ x, y }: Point): number => (x * 7 + y * 13) % 97;

/** The functions start from the one next to the gateway and spread from there. */
const distance = ({ x, y }: Point): number => (x - FIRST_FUNCTION.x) ** 2 + (y - FIRST_FUNCTION.y) ** 2;

const people = grid(PEOPLE, PEOPLE_IN_ROW, (column, row) => ({ x: 18 + column * 40, y: 12 + row * 42 })).toSorted(
  (one, other) => arrival(one) - arrival(other),
);

const functions = grid(FUNCTIONS, FUNCTIONS_IN_ROW, (column, row) => ({
  x: FIRST_FUNCTION.x + column * FUNCTION_STEP,
  y: FIRST_FUNCTION.y + row * FUNCTION_STEP,
})).toSorted((one, other) => distance(one) - distance(other));

const person = ({ x, y }: Point, n: number): string => {
  const tone = PERSON_TONES.charAt(n % PERSON_TONES.length);
  return html`<use href="#person" x="${x}" y="${y}" ${moving(`${tone} come`, { delay: n * 0.03, duration: 0.6, x: -70 })}/>`;
};

const serverless = ({ x, y }: Point, n: number): string => {
  const motion = moving('pop', { delay: 0.85 + n * 0.055, duration: 0.45 });
  return html`<g transform="translate(${x} ${y})"><use href="#function" ${motion}/></g>`;
};

const wire = (n: number): string => {
  const motion = moving('good grow', { delay: 0.8 + n * 0.12, duration: 0.2 });
  return html`<path ${motion} pathLength="100" d="M476 ${184 + n * FUNCTION_STEP}H502"/>`;
};

const request = (n: number): string => {
  const motion = moving('pass', { delay: 0.6 + n * 0.16, duration: 0.6, x: -56, y: -60 });
  return html`<g ${motion}>${circle('f', 348, 212, 7)}</g>`;
};

/**
 * Everyone arrives at once: where there was one service, a function starts for every request.
 *
 * @param t The texts.
 * @returns The story.
 */
export const crowdStory = (t: Translate): string => html`
  <defs>
    <g id="person"><circle cx="14" cy="9" r="9"/><path d="M0 36a14 15 0 0 1 28 0z"/></g>
    <g id="function"><rect class="t" width="48" height="48" rx="12"/><path class="x" d="M16 13h4l12 22M24 21l-8 14"/></g>
  </defs>
  <path ${moving('good grow', { delay: 0.5, duration: 0.4 })} pathLength="100" d="M300 184C300 206 322 212 356 212"/>
  ${repeat(FUNCTIONS / FUNCTIONS_IN_ROW, wire)}
  ${people.map(person)}
  ${repeat(9, request)}
  <g ${moving('show', { delay: 0.7, duration: 0.25 })}>
    <rect class="ground" x="484" y="152" width="322" height="412"/>
  </g>
  ${functions.map(serverless)}
  <g ${moving('show', { delay: 1.4 })}>${word(642, 592, t('map.functions'))}</g>`;
