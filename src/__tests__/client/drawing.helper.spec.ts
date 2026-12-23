import { beforeEach, describe, expect, it, vi } from 'vitest';

import { playDrawings } from '../../client/drawing.helper.ts';
import { FakeAnimation, FakeObserver, pointAt, settle, withAnimations, withVisitor } from '../_motion.ts';
import { find, openPage } from '../_page.ts';

/** The tile of ngx-progress: one of those that play again under the pointer. */
const CARD = '#projects .card';

describe('Given somebody who prefers less motion', () => {
  it('Then no drawing plays, and the page stays as it is, complete', () => {
    openPage();
    withVisitor({ reducedMotion: true });
    const observer = vi.fn();
    vi.stubGlobal('IntersectionObserver', observer);

    playDrawings(vi.fn());

    expect(document.documentElement.classList.contains('motion')).toBe(false);
    expect(observer).not.toHaveBeenCalled();
  });
});

describe('Given the drawings of the page', () => {
  const onSeen = vi.fn();

  beforeEach(() => {
    openPage();
    withVisitor({ reducedMotion: false });
  });

  it('Then each one waits to be well inside the screen', () => {
    playDrawings(onSeen);

    expect(document.documentElement.classList.contains('motion')).toBe(true);
    expect(FakeObserver.last.margin).toBe('0px 0px -25% 0px');
    expect(FakeObserver.last.watched.size).toBe(document.querySelectorAll('[data-play]').length);
  });

  it('Then it plays once, when it comes into view', () => {
    playDrawings(onSeen);
    const tile = find(CARD);

    FakeObserver.last.show(tile, false);
    expect(tile.classList.contains('seen')).toBe(false);

    FakeObserver.last.show(tile);
    expect(tile.classList.contains('seen')).toBe(true);
    expect(FakeObserver.last.watched.has(tile)).toBe(false);
    expect(onSeen).toHaveBeenCalledExactlyOnceWith(tile);
  });

  it('Then under the pointer it rewinds, fast, and plays again', async () => {
    expect.assertions(2);
    const [drawing, tile] = [new FakeAnimation(find(`${CARD} .load`)), new FakeAnimation(find(CARD))];
    withAnimations([drawing, tile]);
    playDrawings(onSeen);

    pointAt(find(CARD));
    await settle();

    expect(drawing.plays.map(({ rate }) => rate)).toEqual([-3, 1]);
    expect(tile.plays, 'the tile itself holds still').toEqual([]);
  });

  it('Then a drawing still playing is left alone', async () => {
    expect.assertions(1);
    const [still, moving] = [new FakeAnimation(find(`${CARD} .load`)), new FakeAnimation(find(`${CARD} .wheel`))];
    moving.playState = 'running';
    withAnimations([still, moving]);
    playDrawings(onSeen);

    pointAt(find(CARD));
    await settle();

    expect([...still.plays, ...moving.plays]).toEqual([]);
  });

  it('Then a drawing that never played does not start under the pointer', async () => {
    expect.assertions(1);
    const elsewhere = new FakeAnimation(find('.home .beat'));
    withAnimations([elsewhere]);
    playDrawings(onSeen);

    pointAt(find(CARD));
    await settle();

    expect(elsewhere.plays).toEqual([]);
  });

  it('Then a drawing hidden while it rewinds stops there, without an error', async () => {
    expect.assertions(1);
    const drawing = new FakeAnimation(find(`${CARD} .load`));
    const play = vi.spyOn(drawing, 'play').mockImplementationOnce(() => {
      drawing.finished = Promise.reject(new DOMException('The animation was cancelled', 'AbortError'));
    });
    withAnimations([drawing]);
    playDrawings(onSeen);

    pointAt(find(CARD));
    await settle();

    expect(play).toHaveBeenCalledTimes(1);
  });

  it.each(['.lab', '.home'])('Then the drawing of %s does not, because its list plays it', async tile => {
    expect.assertions(1);
    const drawing = new FakeAnimation(find(`${tile} svg path`));
    withAnimations([drawing]);
    playDrawings(onSeen);

    pointAt(find(tile));
    await settle();

    expect(drawing.plays).toEqual([]);
  });
});
