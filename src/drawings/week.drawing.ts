import { artwork, html, repeat } from '#helpers';
import type { Translate } from '#models';

const DAYS = 7;
const MEALS = 14;

/** The colours of the food, and the two meals still without a plan. */
const TONES = 'stgstogsgtostg';
const EMPTY_MEALS: ReadonlySet<number> = new Set([3, 9]);

/** A plate, with two foods in it. The colours of the second half follow another order, so the plates look different. */
const meal = (n: number): string => {
  const day = n % DAYS;
  const row = Math.floor(n / DAYS);
  const x = 30 + day * 50;
  const y = 76 + row * 70;
  const food = html`
    <path class="${TONES.charAt(n)}" d="M${x - 13} ${y - 1}a13 13 0 0 1 26 0z"/>
    <path class="${TONES.charAt((n * 5 + 3) % MEALS)}" d="M${x - 13} ${y + 1}a13 13 0 0 0 26 0z"/>`;
  return html`<circle class="plate" cx="${x}" cy="${y}" r="22"/>
    <g class="food" style="--n:${day * 2 + row}">${EMPTY_MEALS.has(n) ? '' : food}</g>`;
};

/**
 * A week of lunches and dinners that fills up.
 *
 * @param t The texts: the initials of the days.
 * @returns The SVG element.
 */
export const weekDrawing = (t: Translate): string =>
  artwork(
    { name: 'week', width: 360, height: 190 },
    html`${[...t('recipes.days')].map((day, n) => html`<text x="${30 + n * 50}" y="26">${day}</text>`)}
      ${repeat(MEALS, meal)}`,
  );
