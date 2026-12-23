import { ROOMS } from '#constants';
import { circle, html, rectangle, repeat } from '#helpers';
import type { RoomName, ShelfBox } from '#models';

const STARS = [
  [60, 70, 3],
  [118, 132, 2.2],
  [206, 52, 2.4],
  [604, 60, 2.2],
  [724, 190, 2.8],
  [560, 24, 2.6],
] as const;

/** The three rings around the door, and the ground they stand on. */
const RINGS = [92, 68, 44] as const;

/** What stands on each shelf: the colour, the place, the width and the height of every box. */
const TOP_SHELF = [
  ['t', 402, 30, 28],
  ['i', 436, 16, 34],
  ['i', 455, 16, 34],
  ['s', 486, 40, 22],
  ['g', 530, 30, 32],
] as const;
const BOTTOM_SHELF = [
  ['s', 402, 22, 30],
  ['g', 427, 22, 30],
  ['t', 462, 46, 24],
  ['i', 520, 18, 32],
  ['o', 541, 22, 26],
] as const;

/** The part of a room that lights up with it. The rooms light up in the order of the list (motion.css). */
const roomGroup = (name: RoomName, body: string): string =>
  html`<g class="room ${name}" style="--n:${ROOMS.indexOf(name)}">${body}</g>`;

const room = (name: RoomName, wall: string, inside: string): string =>
  roomGroup(name, html`${wall}<g class="inside">${inside}</g>`);

const wall = (tone: string, x: number, y: number, width: number, height: number): string =>
  rectangle(`wall ${tone}`, x, y, width, height, 14);

const sky = (): string => html`
  <path class="moon" d="M676 58a40 40 0 1 0 30 66 34 34 0 0 1-30-66z"/>
  ${STARS.map(([x, y, radius]) => circle('star', x, y, radius))}
  <path class="lawn" d="M4 452h752"/>`;

/** The door is inside three rings: who belongs goes in, who does not stops at the first. */
const rings = (): string => html`
  ${RINGS.map((radius, n) => {
    const arc = html`M${150 - radius} 448A${radius} ${radius} 0 0 1 150 ${448 - radius}`;
    return html`<path class="ring" style="--c:${n}" d="${arc}"/>`;
  })}
  <g class="guest">${circle('f', 128, 438, 9)}</g>
  <g class="stranger">${circle('b', 38, 438, 9)}</g>`;

const door = (): string => html`
  <path class="t" d="M170 444v-56a33 33 0 0 1 66 0v56z"/>
  ${circle('i', 203, 392, 8)}
  <path class="i" d="M203 392l6 24h-12z"/>`;

/** A tunnel from the cellar to a laptop out on the lawn. */
const laptop = (): string => html`
  <g class="laptop">
    <path class="p" d="M660 392a8 8 0 0 1 8-8h56a8 8 0 0 1 8 8v40h-72z"/>
    <path class="t" d="M668 392h56v32h-56z"/>
    <path class="p" d="M646 434h100l-5 12h-90z"/>
  </g>`;

const tunnel = (): string => {
  const way = 'M482 520H666a30 30 0 0 0 30-30V452';
  return html`
    <path class="pipe" d="${way}"/>
    <path class="data" pathLength="100" d="${way}"/>
    ${circle('t', 482, 520, 27)}${circle('i', 482, 520, 15)}`;
};

/** Three lamps on one line: the first is out, and the second gives the light. */
const lamps = (): string => {
  const lamp = (x: number, tone: string): string =>
    html`<path class="cord" d="M${x} 214v26"/><path class="${tone}" d="M${x - 24} 264a24 24 0 0 1 48 0z"/>`;
  const light = (x: number, place: string): string =>
    html`<path class="light ${place}" d="M${x - 24} 268h48l15 52h-78z"/>`;
  return html`
    ${light(190, 'first')}${light(257, 'second')}
    ${lamp(190, 'spent')}${lamp(257, 't')}${lamp(325, 't')}
    <path class="out" d="M183 281l14 14m0-14-14 14"/>`;
};

const roof = (): string => html`<path class="wall roof s" d="M130 194L370 34l240 160z"/>`;

const heartbeat = (): string => html`
  ${circle('i', 370, 130, 41)}
  <path class="beat" pathLength="100" d="M338 131h15l8-17 13 33 9-23 5 7h14"/>`;

const battery = (): string => html`
  ${rectangle('case', 180, 495, 146, 50, 11)}
  ${rectangle('i', 331, 510, 9, 20, 4)}
  ${repeat(4, n => html`<g class="cell" style="--c:${n}">${rectangle('g', 190 + n * 32, 505, 28, 30, 5)}</g>`)}`;

/** The containers are stacked, and the last one is on its way down. */
const crates = (): string => {
  const crate = (tone: string, x: number, y: number): string => html`
    ${rectangle(tone, x, y, 58, 32, 5)}
    ${repeat(4, n => html`<path class="ridge" d="M${x + 14 + n * 10} ${y + 8}v16"/>`)}`;
  return html`
    ${crate('t', 454, 406)}${crate('g', 518, 406)}
    <g class="load-down"><path class="cord" d="M515 334v38"/>${crate('s', 486, 370)}</g>`;
};

const shelf = (y: number, boxes: readonly ShelfBox[]): string => html`
  ${boxes.map(([tone, x, width, height]) => rectangle(tone, x, y - height, width, height, 4))}
  <path class="board" d="M392 ${y + 2}h181"/>`;

const livingRoom = (): string => html`
  <path class="i" d="M284 416a11 11 0 0 1 22 0v4h56v-4a11 11 0 0 1 22 0v20h-100z"/>
  <path class="t" d="M302 398a10 10 0 0 1 10-10h44a10 10 0 0 1 10 10v18h-64z"/>
  <circle class="dial" cx="404" cy="368" r="14"/>
  <circle class="dial warm" pathLength="100" cx="404" cy="368" r="14" transform="rotate(-90 404 368)"/>`;

/**
 * The home in section: a room for each thing that keeps it running. It shows what each one does and never what it runs
 * on: no names of programs, versions or addresses.
 *
 * @returns The SVG element.
 */
export const houseDrawing = (): string => html`
  <svg class="house" viewBox="0 0 760 580" aria-hidden="true">
    ${sky()}
    ${roomGroup('security', rings())}
    ${room('security', wall('p', 150, 334, 105, 110), door())}
    ${roomGroup('private', laptop())}
    ${room('private', wall('p', 375, 470, 215, 100), tunnel())}
    ${room('available', wall('p', 150, 214, 215, 110), lamps())}
    ${room('watched', roof(), heartbeat())}
    ${room('power', wall('f', 150, 470, 215, 100), battery())}
    ${room('containers', wall('p', 440, 334, 150, 110), crates())}
    ${room('storage', wall('f', 375, 214, 215, 110), shelf(262, TOP_SHELF) + shelf(312, BOTTOM_SHELF))}
    ${room('automation', wall('f', 265, 334, 165, 110), livingRoom())}
  </svg>`;
