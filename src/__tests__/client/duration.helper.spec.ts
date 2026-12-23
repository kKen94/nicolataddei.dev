import { describe, expect, it } from 'vitest';

import { CURRENT_JOB, LANGUAGES } from '#constants';

import { showDurations } from '../../client/duration.helper.ts';
import { find, openPage } from '../_page.ts';

/** What the page says about time: the length of the current job, then the years of work. */
const written = (): (string | null)[] =>
  [find('.length'), ...document.querySelectorAll('[data-years]')].map(({ textContent }) => textContent);

describe.each(LANGUAGES)('Given the page in %s', language => {
  it('Then in the month it was written the script changes nothing of what who has no script reads', () => {
    openPage(language);
    const before = written();
    const [year = 0, month = 0] = CURRENT_JOB.from.split('-').map(Number);

    showDurations(new Date(year, month - 1 + CURRENT_JOB.months, 15));

    expect(before).toHaveLength(3);
    expect(written()).toEqual(before);
    expect(find('[data-from]').style.getPropertyValue('--months')).toBe(String(CURRENT_JOB.months));
  });
});

describe('Given a page opened later', () => {
  it.each([
    ['en', new Date(2027, 7, 1), '6 years', '10', '6'],
    ['en', new Date(2027, 8, 1), '6 years 1 month', '10', '6'],
    ['it', new Date(2027, 8, 1), '6 anni 1 mese', '10', '6'],
    ['it', new Date(2027, 9, 1), '6 anni 2 mesi', '11', '6'],
  ] as const)('Then in %s on %s the job has lasted %s', (language, now, length, years, yearsWithTeams) => {
    openPage(language);

    showDurations(now);

    expect(written()).toEqual([length, years, yearsWithTeams]);
  });

  it('Then the tile of the job grows with it, and its numbers are in bold', () => {
    openPage();

    showDurations(new Date(2027, 8, 1));

    expect(find('[data-from]').style.getPropertyValue('--months')).toBe('73');
    expect(find('.length').innerHTML).toBe('<i><strong>6</strong> years</i> <i><strong>1</strong> month</i>');
  });
});
