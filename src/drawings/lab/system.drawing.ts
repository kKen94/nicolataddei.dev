import { DATABASE_Y, REPLICA_Y } from '#constants';
import { html, rectangle } from '#helpers';
import type { ProblemName, Translate } from '#models';

import { alerts, box, database, gateway, orders, queue, word } from './pieces.drawing.ts';

/** The heights of the chart on the page. */
const BARS = [54, 92, 70, 124, 100] as const;

/** A line or a piece of the system, with the problems it takes part in: for the others it steps back (lab.css). */
const link = (problems: readonly ProblemName[], path: string): string =>
  html`<path class="${['link', ...problems].join(' ')}" d="${path}"/>`;

const node = (problems: readonly ProblemName[], body: string): string =>
  html`<g class="${['node', ...problems].join(' ')}">${body}</g>`;

const links = (): string[] => [
  link(['flood'], 'M214 262H356'),
  link(['drop'], 'M214 380H356'),
  link(['flood'], 'M476 212H560'),
  link(['drop'], 'M476 504H560'),
  link([], 'M724 212H810'),
  link(['stop'], 'M642 264V326M642 390V452'),
  link(['design'], 'M642 118V160'),
  link(['copies'], 'M880 274V446'),
];

const page = (t: Translate): string =>
  html`${box(2, 200, 212, 250, 'p')}${word(24, 236, t('map.page'), 'start')}
    ${BARS.map((height, n) => rectangle('s', 24 + n * 36, 428 - height, 24, height, 5))}`;

/** The build is an arch: its keystone is the check that holds the design. */
const build = (): string => html`
  <path class="s" d="M560 23a15 15 0 0 1 15-15h134a15 15 0 0 1 15 15v95h-48V90a34 34 0 0 0-68 0v28h-48z"/>
  <path class="t" d="M628 8h28l-6 54h-16z"/>
  ${word(740, 70, 'Build', 'pale start')}`;

/**
 * The system at rest: a page, a gateway, two services with a queue between them, a database and its replica, and the
 * build that guards the design.
 *
 * @param t The texts.
 * @returns The lines and the pieces.
 */
export const systemDrawing = (t: Translate): string =>
  html`${links()}
    ${node(['flood'], word(285, 242, 'HTTP'))}
    ${node(['drop'], word(285, 356, 'WebSocket'))}
    ${node(['drop', 'flood', 'compute'], page(t))}
    ${node(['compute'], box(2, 500, 212, 96, 'off') + word(22, 554, 'Web Worker', 'pale start'))}
    ${node(['drop', 'flood', 'crowd', 'lost'], gateway('s'))}
    ${node(['flood', 'stop', 'design', 'lost'], orders(t('map.orders'), 't'))}
    ${node(['drop', 'stop', 'lost'], alerts(t('map.alerts'), 't'))}
    ${node(['stop', 'lost'], queue('track') + word(546, 364, t('map.queue'), 'pale end'))}
    ${node(['copies', 'lost'], database(DATABASE_Y, 'Database', 'g'))}
    ${node(['copies', 'lost'], database(REPLICA_Y, t('map.replica'), 'g'))}
    ${node(['design'], build())}`;
