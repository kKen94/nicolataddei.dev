import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { startProblems } from '../../client/problem.helper.ts';
import { FakeAnimation, pointAt, withAnimations } from '../_motion.ts';
import { find, openPage } from '../_page.ts';

const picked = (): string => document.querySelector<HTMLInputElement>('.lab input:checked')?.value ?? 'none';

const line = (problem: string): Element => find(`.lab label:has([value=${problem}])`);

describe('Given the problems of the main drawing', () => {
  let story: FakeAnimation;

  beforeEach(() => {
    vi.useFakeTimers();
    openPage();
    story = new FakeAnimation(find('.map .link'));
    withAnimations([story]);
    startProblems();
  });

  afterEach(() => vi.useRealTimers());

  it('Then the page opens with the first one picked, and no story starts by itself', () => {
    expect(picked()).toBe('drop');
    expect(story.plays).toEqual([]);
  });

  it('Then the mouse picks one by staying on it, and its story plays from the start', () => {
    pointAt(line('stop'));

    vi.advanceTimersByTime(159);
    expect(picked()).toBe('drop');

    vi.advanceTimersByTime(1);
    expect(picked()).toBe('stop');
    expect(story.plays).toEqual([{ from: 0, rate: 1 }]);
  });

  it('Then the mouse that only crosses the list picks nothing', () => {
    pointAt(line('stop'));
    vi.advanceTimersByTime(100);
    line('stop').dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));

    vi.advanceTimersByTime(1000);

    expect(picked()).toBe('drop');
    expect(story.plays).toEqual([]);
  });

  it('Then a finger that scrolls the list picks nothing', () => {
    pointAt(line('stop'), 'touch');

    vi.advanceTimersByTime(1000);

    expect(picked()).toBe('drop');
  });

  it('Then the mouse on the problem already picked does not interrupt its story', () => {
    pointAt(line('drop'));

    vi.advanceTimersByTime(1000);

    expect(story.plays).toEqual([]);
  });

  it('Then a click plays its story from the start, even when it is already picked', () => {
    find('.lab [value=drop]').click();
    find('.lab [value=lost]').click();

    expect(picked()).toBe('lost');
    expect(story.plays).toEqual([
      { from: 0, rate: 1 },
      { from: 0, rate: 1 },
    ]);
  });
});
