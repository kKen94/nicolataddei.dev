import { artwork, circle, html, rectangle } from '#helpers';
import type { Translate } from '#models';

/** Drawn around their centre: a fork and a knife, a ticket, the moon. */
const DINNER =
  'M-17-20h3.5v10h2.5v-10h3.5v10h2.5v-10h3.5v12q0 5-5.5 5v21a2.2 2.2 0 0 1-4.4 0v-21q-5.6 0-5.6-5zM8-20q10 5 10 20v3h-5v15a2.5 2.5 0 0 1-5 0z';
const EVENT = 'M-24-11l45-10 2.2 9.8a5 5 0 0 0 2.2 9.8l2.2 9.8-45 10-2.2-9.8a5 5 0 0 0-2.2-9.8z';
const NIGHT = 'M5-20a20.5 20.5 0 1 0 15 24a16.5 16.5 0 0 1-15-24z';

/** What the budget pays for. Each part takes its share, and together they are as wide as the budget: nothing is left. */
const PARTS = [
  { x: 0, width: 128, tone: 't', icon: DINNER },
  { x: 136, width: 88, tone: 'o', icon: EVENT },
  { x: 232, width: 128, tone: 'm', icon: NIGHT },
] as const;

const part = ({ x, width, tone, icon }: (typeof PARTS)[number], n: number): string => html`
  <g class="slice" style="--n:${n}">${rectangle(tone, x, 96, width, 86, 16)}
    <path class="i" transform="translate(${x + width / 2} 139)" d="${icon}"/></g>`;

/**
 * A budget, as Bonplano asks for it, and the plan that fills it: a dinner, an event and a night.
 *
 * @param t The texts: the budget, and a line for screen readers.
 * @returns The SVG element.
 */
export const budgetDrawing = (t: Translate): string =>
  artwork(
    { name: 'budget', width: 360, height: 190, label: t('bonplano.drawing') },
    html`${rectangle('plate', 0, 8, 360, 72, 20)}
      ${circle('s', 42, 44, 20)}${rectangle('i', 33, 42, 18, 4, 2)}
      <text x="180" y="58">${t('bonplano.budget')}</text>
      ${circle('s', 318, 44, 20)}${rectangle('i', 309, 42, 18, 4, 2)}${rectangle('i', 316, 35, 4, 18, 2)}
      ${PARTS.map(part)}`,
  );
