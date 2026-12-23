import { MONTHS_IN_YEAR } from '#constants';
import { monthsSince } from '#helpers';

import { findElement, findElements, readData } from './page.helper.ts';

/** Writes a count with its unit in the language of the page, with the number in bold: `<i><strong>5</strong> years</i>`. */
const writeCount = (count: number, unit: 'year' | 'month'): HTMLElement => {
  const format = new Intl.NumberFormat(document.documentElement.lang, { style: 'unit', unit, unitDisplay: 'long' });
  const parts = format.formatToParts(count).map(({ type, value }) => {
    if (type !== 'integer') {
      return value;
    }
    const bold = document.createElement('strong');
    bold.textContent = value;
    return bold;
  });
  const line = document.createElement('i');
  line.append(...parts);
  return line;
};

/** How long the current job has lasted: it decides the height of its tile, and it is written on it. */
const showCurrentJob = (now: Date): void => {
  const job = findElement('[data-from]', HTMLElement);
  const months = monthsSince(readData(job, 'from'), now);
  job.style.setProperty('--months', String(months));

  const lines = [
    { count: Math.floor(months / MONTHS_IN_YEAR), unit: 'year' },
    { count: months % MONTHS_IN_YEAR, unit: 'month' },
  ] as const;
  const written = lines.filter(({ count }) => count > 0).map(({ count, unit }) => writeCount(count, unit));
  findElement('.length', HTMLElement, job).replaceChildren(
    ...written.flatMap((line, n) => (n > 0 ? [' ', line] : [line])),
  );
};

/**
 * Counts again what depends on today: the length of the current job and the years of work.
 *
 * @param now Today.
 */
export const showDurations = (now: Date): void => {
  showCurrentJob(now);
  for (const years of findElements('[data-years]', HTMLElement)) {
    years.textContent = String(Math.floor(monthsSince(readData(years, 'years'), now) / MONTHS_IN_YEAR));
  }
};
