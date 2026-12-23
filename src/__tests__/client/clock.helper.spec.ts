import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { startClock } from '../../client/clock.helper.ts';
import { find, openPage } from '../_page.ts';

const clock = (): Record<'time' | 'hour' | 'minute', string | null> => ({
  time: find('.clock time').textContent,
  hour: find('.clock').style.getPropertyValue('--hour'),
  minute: find('.clock').style.getPropertyValue('--minute'),
});

describe('Given the clock of the contacts, read from Los Angeles', () => {
  beforeEach(() => openPage());
  afterEach(() => vi.useRealTimers());

  it('Then without the script it stays hidden', () => {
    expect(find('.clock').hidden).toBe(true);
  });

  it.each([
    ['in winter', '2026-12-23T22:30:00Z', { time: '23:30', hour: '345deg', minute: '180deg' }],
    ['in summer', '2026-07-15T10:05:00Z', { time: '12:05', hour: '2.5deg', minute: '30deg' }],
    ['past midnight', '2026-07-15T22:00:00Z', { time: '00:00', hour: '0deg', minute: '0deg' }],
  ])('Then %s it tells the time in Italy, with its hands in place', (_, now, expected) => {
    vi.useFakeTimers({ now: new Date(now) });

    startClock();

    expect(find('.clock').hidden).toBe(false);
    expect(clock()).toEqual(expected);
  });

  it('Then it goes on with the time', () => {
    vi.useFakeTimers({ now: new Date('2026-12-23T08:59:30Z') });
    startClock();

    vi.advanceTimersByTime(60_000);

    expect(clock().time).toBe('10:00');
  });
});
