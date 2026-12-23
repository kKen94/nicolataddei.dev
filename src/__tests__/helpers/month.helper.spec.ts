import { describe, expect, it } from 'vitest';

import { monthsSince } from '#helpers';

describe('Given a job that started in August 2021', () => {
  it.each([
    ['in the month it started', new Date(2021, 7, 31), 0],
    ['on the first day of the next month', new Date(2021, 8, 1), 1],
    ['one year later', new Date(2022, 7, 1), 12],
    ['past a new year', new Date(2027, 0, 1), 65],
  ])('Then %s it counts the months of the calendar, not the days', (_, now, months) => {
    expect(monthsSince('2021-08', now)).toBe(months);
  });

  it('Then the month is the one on the calendar of who reads the page', () => {
    // Already January in Italy, still December in Los Angeles, where the specs run.
    expect(monthsSince('2021-08', new Date('2027-01-01T02:00:00Z'))).toBe(64);
  });
});
