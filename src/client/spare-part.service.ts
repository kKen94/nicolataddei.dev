import { BIG_END, MOVING_LINES, SMALL_END_BOX, SMALL_END_KEYS, SMALL_END_REST, SMALL_END_TOUR } from '#constants';
import { keepOnSheet, sparePartLines } from '#helpers';
import type { Point } from '#models';

import { findElement, readData } from './page.helper.ts';

/** The spare part on the page: where its small end is, and whether somebody has moved it. */
export class SparePartService {
  readonly sheet = findElement('.part', SVGSVGElement);
  readonly #knob = findElement('.knob', SVGElement, this.sheet);
  readonly #value = findElement('.value', SVGElement, this.sheet);
  #centre: Point = SMALL_END_REST;
  #touched = false;

  constructor() {
    this.#describe();
    this.#listen();
    this.moveTo(SMALL_END_REST);
  }

  /**
   * Moves the small end, as far as the sheet allows, and draws the part again.
   *
   * @param place Where to take it.
   */
  moveTo(place: Point): void {
    this.#centre = keepOnSheet(place);
    const lines = sparePartLines(this.#centre);
    for (const name of MOVING_LINES) {
      findElement(`.${name}`, SVGElement, this.sheet).setAttribute('d', lines[name]);
    }
    this.#value.textContent = String(lines.distance);
    this.#value.setAttribute('transform', lines.value);
    this.#knob.setAttribute('transform', lines.knob);
    this.#knob.setAttribute('aria-valuenow', String(lines.distance));
  }

  /** Takes the small end on a round trip, to show that it moves. It stops as soon as somebody takes it. */
  tour(): void {
    let start: number | undefined;
    const frame = (time: number): void => {
      if (this.#touched) {
        return;
      }
      start ??= time;
      const part = Math.min(1, (time - start) / SMALL_END_TOUR.duration);
      // It leaves and arrives slowly, on a round path.
      const turn = part * part * (3 - 2 * part) * 2 * Math.PI;
      this.moveTo({
        x: SMALL_END_REST.x + SMALL_END_TOUR.x * Math.sin(turn),
        y: SMALL_END_REST.y + SMALL_END_TOUR.y * (1 - Math.cos(turn)),
      });
      if (part < 1) {
        requestAnimationFrame(frame);
      }
    };
    requestAnimationFrame(frame);
  }

  /** The knob becomes a slider only here: without the script it does not move, so it must not say that it does. */
  #describe(): void {
    const { left, right, top } = SMALL_END_BOX;
    const slider = {
      tabindex: '0',
      role: 'slider',
      'aria-label': readData(this.#knob, 'label'),
      'aria-valuemin': String(sparePartLines({ x: left, y: BIG_END.y }).distance),
      'aria-valuemax': String(sparePartLines({ x: right, y: top }).distance),
    };
    for (const [name, value] of Object.entries(slider)) {
      this.#knob.setAttribute(name, value);
    }
  }

  /** Brings the small end under the pointer, unless the sheet is not on the screen. */
  #follow({ clientX, clientY }: MouseEvent): void {
    const matrix = this.sheet.getScreenCTM();
    if (matrix) {
      this.#touched = true;
      this.moveTo(new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse()));
    }
  }

  #listen(): void {
    this.#knob.addEventListener('pointerdown', event => {
      this.#touched = true;
      this.#knob.setPointerCapture(event.pointerId);
      event.preventDefault();
      this.#knob.focus({ preventScroll: true });
    });
    this.#knob.addEventListener('pointermove', event => {
      if (this.#knob.hasPointerCapture(event.pointerId)) {
        this.#follow(event);
      }
    });
    // Who cannot drag takes the small end where they click. A screen reader clicks without a pointer, so without a place:
    // that click counts zero.
    this.sheet.addEventListener('click', event => {
      if (event.detail > 0) {
        this.#follow(event);
      }
    });
    this.#knob.addEventListener('keydown', event => {
      const step = SMALL_END_KEYS[event.key];
      if (step) {
        event.preventDefault();
        this.#touched = true;
        this.moveTo({ x: this.#centre.x + step.x, y: this.#centre.y + step.y });
      }
    });
  }
}
