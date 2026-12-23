import { CLOCK_TICK, HOUR_ANGLE, MINUTE_ANGLE, TIME_ZONE } from '#constants';

import { findElement } from './page.helper.ts';

/** Sets the hands and the time in Italy, wherever the visitor is, and shows the clock. */
const setClock = (clock: HTMLElement, format: Intl.DateTimeFormat): void => {
  const time = format.format(new Date());
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  findElement('time', HTMLElement, clock).textContent = time;
  clock.style.setProperty('--hour', `${(hours % 12) * HOUR_ANGLE + minutes / 2}deg`);
  clock.style.setProperty('--minute', `${minutes * MINUTE_ANGLE}deg`);
  clock.hidden = false;
};

/** Starts the clock of the contacts, which the page keeps hidden until it has the right time. */
export const startClock = (): void => {
  const clock = findElement('.clock', HTMLElement);
  const format = new Intl.DateTimeFormat(document.documentElement.lang, {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  setClock(clock, format);
  setInterval(() => setClock(clock, format), CLOCK_TICK);
};
