import { DATABASE_Y, REPLICA_Y } from '#constants';
import { html } from '#helpers';
import type { EnvironmentPiece, Translate } from '#models';

import { alerts, box, database, gateway, moving, orders, queue, word } from './pieces.drawing.ts';

/** The lengths of the lines of code, one for each piece. */
const CODE = [112, 90, 132, 76, 118, 98] as const;

const pieces = (t: Translate): readonly EnvironmentPiece[] => [
  [1.2, 'M416 126V160', gateway('plan', 'pale'), gateway('s')],
  [1.75, 'M476 212H560', orders(t('map.orders'), 'plan', 'pale'), orders(t('map.orders'), 't')],
  [2.25, 'M642 264V326', queue('plan'), queue('track')],
  [2.75, 'M642 390V452', alerts(t('map.alerts'), 'plan', 'pale'), alerts(t('map.alerts'), 't')],
  [3.2, 'M724 212H810', database(DATABASE_Y, 'Database', 'plan', 'pale'), database(DATABASE_Y, 'Database', 'g')],
  [
    3.75,
    'M880 274V446',
    database(REPLICA_Y, t('map.replica'), 'plan', 'pale'),
    database(REPLICA_Y, t('map.replica'), 'g'),
  ],
];

const line = ([ready, path]: EnvironmentPiece): string =>
  html`<path ${moving('good grow', { delay: ready - 0.4, duration: 0.45 })} pathLength="100" d="${path}"/>`;

const plan = ([ready, , drawing]: EnvironmentPiece): string =>
  html`<g ${moving('flash', { duration: ready + 0.15 })}>${drawing}</g>`;

const built = ([ready, , , drawing]: EnvironmentPiece): string =>
  html`<g ${moving('come', { delay: ready, duration: 0.5, y: -30 })}>${drawing}</g>`;

/** The dot of a line of code turns green when its piece is ready. */
const tick = ([ready]: EnvironmentPiece, n: number): string =>
  html`<circle ${moving('done', { delay: ready, duration: 0.3 })} cx="294" cy="${54 + n * 12}" r="4.5"/>`;

/**
 * The environment is gone: only the plan is left, and Terraform builds each piece again, after the one it hangs from.
 *
 * @param t The texts.
 * @returns The story.
 */
export const lostStory = (t: Translate): string => {
  const environment = pieces(t);
  return html`
    ${environment.map(line)}${environment.map(plan)}${environment.map(built)}
    ${box(270, 8, 210, 118, 'p')}${word(290, 38, 'Terraform', 'start')}
    ${CODE.map((width, n) => html`<rect class="code" x="306" y="${51 + n * 12}" width="${width}" height="6" rx="3"/>`)}
    ${environment.map(tick)}`;
};
