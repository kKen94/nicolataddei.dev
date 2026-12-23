import { afterEach, describe, expect, it, vi } from 'vitest';

import { FakeObserver, withAnimations, withVisitor } from '../_motion.ts';
import { find, openPage } from '../_page.ts';

describe('Given the script of the page', () => {
  afterEach(() => vi.useRealTimers());

  it('Then it starts everything, and the spare part moves when its tile comes into view', async () => {
    expect.assertions(6);
    vi.useFakeTimers({ now: new Date('2027-09-01T12:00:00Z') });
    const frame = vi.fn();
    vi.stubGlobal('requestAnimationFrame', frame);
    openPage('it');
    withVisitor({ reducedMotion: false });
    withAnimations([]);

    await import('../../client/main.ts');

    expect(find('.length').textContent).toBe('6 anni 1 mese');
    expect(find('.clock time').textContent).toBe('14:00');
    expect(find('.skills dd strong span').dataset['word']).toBe('Serverless,');
    expect(find('.knob').getAttribute('role')).toBe('slider');

    FakeObserver.last.show(find('.lab'));
    expect(frame).not.toHaveBeenCalled();

    FakeObserver.last.show(find('.year-2019'));
    expect(frame).toHaveBeenCalledOnce();
  });
});
