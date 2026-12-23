import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MOVING_LINES } from '#constants';

import { SparePartService } from '../../client/spare-part.service.ts';
import { find, openPage } from '../_page.ts';

const knob = (): HTMLElement => find('.part .knob');

const distance = (): string | null => knob().getAttribute('aria-valuenow');

const press = (key: string): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', { key, cancelable: true });
  knob().dispatchEvent(event);
  return event;
};

/** Puts the sheet on the screen at half its size, 100 pixels from the left and 50 from the top. */
const showSheet = (sheet: SVGSVGElement): void => {
  vi.stubGlobal(
    'DOMPoint',
    class {
      readonly x: number;
      readonly y: number;

      constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
      }

      matrixTransform(toSheet: (screen: { x: number; y: number }) => { x: number; y: number }): object {
        return toSheet(this);
      }
    },
  );
  const inverse = (): unknown => (screen: { x: number; y: number }) => ({
    x: (screen.x - 100) * 2,
    y: (screen.y - 50) * 2,
  });
  Object.assign(sheet, { getScreenCTM: () => ({ inverse }) });
};

const drag = (type: string, clientX: number, clientY: number): void => {
  knob().dispatchEvent(new PointerEvent(type, { clientX, clientY, pointerId: 7, cancelable: true }));
};

describe('Given the spare part', () => {
  let part: SparePartService;

  beforeEach(() => {
    openPage();
    part = new SparePartService();
    const held = new Set<number>();
    Object.assign(knob(), {
      setPointerCapture: (id: number) => held.add(id),
      hasPointerCapture: (id: number) => held.has(id),
    });
  });

  it('Then the script draws the same lines the page has already', () => {
    const lines = (): (string | null)[] => MOVING_LINES.map(name => find(`.part .${name}`).getAttribute('d'));
    const drawn = lines();
    openPage();

    expect(drawn).toEqual(lines());
  });

  it('Then its knob is a slider that says what it measures, and between which distances', () => {
    const attributes = ['role', 'tabindex', 'aria-label', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow'];

    expect(attributes.map(name => knob().getAttribute(name))).toEqual([
      'slider',
      '0',
      'Distance between the holes of the spare part',
      '160',
      '303',
      '233',
    ]);
  });

  it.each([
    ['ArrowRight', '241'],
    ['ArrowLeft', '226'],
    ['ArrowUp', '234'],
    ['ArrowDown', '233'],
  ])('Then %s moves the small end, and the page does not scroll', (key, expected) => {
    const event = press(key);

    expect(distance()).toBe(expected);
    expect(event.defaultPrevented).toBe(true);
  });

  it('Then the other keys keep doing what they do', () => {
    expect(press('Tab').defaultPrevented).toBe(false);
    expect(distance()).toBe('233');
  });

  it('Then the small end does not leave the sheet', () => {
    for (let n = 0; n < 50; n++) {
      press('ArrowRight');
    }

    expect(knob().getAttribute('transform')).toBe('translate(440.0 138.0)');
  });

  it('Then the pointer that holds the knob moves the small end, wherever the sheet is on the screen', () => {
    showSheet(part.sheet);

    drag('pointermove', 260, 125);
    expect(distance(), 'nobody holds it yet').toBe('233');

    drag('pointerdown', 286, 119);
    drag('pointermove', 260, 125);

    expect(knob().getAttribute('transform')).toBe('translate(320.0 150.0)');
    expect(find('.part .value').textContent).toBe('181');
    expect(document.activeElement).toBe(knob());
  });

  describe('When somebody cannot drag', () => {
    const click = (element: Element, detail: number, clientX: number, clientY: number): void => {
      element.dispatchEvent(new MouseEvent('click', { detail, clientX, clientY, bubbles: true }));
    };

    beforeEach(() => showSheet(part.sheet));

    it('Then a click on the sheet takes the small end there', () => {
      click(find('.part .outline'), 1, 260, 125);

      expect(knob().getAttribute('transform')).toBe('translate(320.0 150.0)');
    });

    it('Then the click of a screen reader, which has no place, leaves it where it is', () => {
      click(knob(), 0, 0, 0);

      expect(distance()).toBe('233');
    });
  });

  it('Then a sheet that is not on the screen cannot be dragged', () => {
    Object.assign(part.sheet, { getScreenCTM: () => null });

    drag('pointerdown', 286, 119);
    drag('pointermove', 260, 125);

    expect(distance()).toBe('233');
  });

  describe('When it shows that it moves', () => {
    let frames: FrameRequestCallback[];

    /** Draws the next frame, at a moment in milliseconds. */
    const next = (time: number): void => frames.shift()?.(time);

    beforeEach(() => {
      frames = [];
      vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => frames.push(frame));
    });

    it('Then it goes around, comes back where it was, and stops', () => {
      part.tour();

      next(1000);
      expect(distance()).toBe('233');
      next(1900);
      expect(distance(), 'a quarter of the time').not.toBe('233');
      next(4600);

      expect(distance()).toBe('233');
      expect(frames).toEqual([]);
    });

    it('Then who takes the knob stops the trip', () => {
      part.tour();
      next(1000);
      press('ArrowRight');

      next(1900);

      expect(distance()).toBe('241');
      expect(frames).toEqual([]);
    });
  });
});
