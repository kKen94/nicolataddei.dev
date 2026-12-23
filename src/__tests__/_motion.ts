import { vi } from 'vitest';

/** What an animation moves, and when it starts. jsdom has no animations, so the tests bring their own. */
export class FakeEffect {
  readonly target: Element;
  readonly #delay: number | undefined;

  constructor(target: Element, delay?: number) {
    this.target = target;
    this.#delay = delay;
  }

  /** Like the browser's, it can leave out a delay nobody set. */
  getTiming(): { delay?: number } {
    return this.#delay === undefined ? {} : { delay: this.#delay };
  }
}

/** An animation at rest, which writes down each time the page plays it: from which moment, and how fast. */
export class FakeAnimation {
  readonly effect: FakeEffect;
  readonly plays: { from: number; rate: number }[] = [];
  currentTime = 5000;
  playbackRate = 1;
  playState: AnimationPlayState = 'finished';
  finished: Promise<unknown> = Promise.resolve();

  constructor(target: Element, delay?: number) {
    this.effect = new FakeEffect(target, delay);
  }

  play(): void {
    this.plays.push({ from: this.currentTime, rate: this.playbackRate });
  }
}

/**
 * Gives the document its animations.
 *
 * @param animations The animations. One that is not a `FakeAnimation` stands for a transition of the styles.
 */
export const withAnimations = (animations: readonly { readonly effect: { readonly target: Element } }[]): void => {
  vi.stubGlobal('CSSAnimation', FakeAnimation);
  vi.stubGlobal('KeyframeEffect', FakeEffect);
  Object.defineProperty(Element.prototype, 'getAnimations', {
    configurable: true,
    value(this: Element) {
      return animations.filter(({ effect }) => this.contains(effect.target));
    },
  });
};

/** An observer the tests move by hand: `show` brings an element into view, or only near it. */
export class FakeObserver {
  static last: FakeObserver;
  readonly watched = new Set<Element>();
  readonly margin: string | undefined;
  readonly #report: IntersectionObserverCallback;

  constructor(report: IntersectionObserverCallback, { rootMargin }: IntersectionObserverInit = {}) {
    this.#report = report;
    this.margin = rootMargin;
    FakeObserver.last = this;
  }

  observe(element: Element): void {
    this.watched.add(element);
  }

  unobserve(element: Element): void {
    this.watched.delete(element);
  }

  show(target: Element, isIntersecting = true): void {
    const entry = { target, isIntersecting };
    Reflect.apply(this.#report, undefined, [[entry], this]);
  }
}

/**
 * Sets what the visitor prefers, and the observer the tests move.
 *
 * @param reducedMotion Whether they asked their system for less motion.
 */
export const withVisitor = ({ reducedMotion }: { reducedMotion: boolean }): void => {
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)' && reducedMotion,
  }));
};

/**
 * The pointer goes over an element.
 *
 * @param element The element.
 * @param pointerType What points at it.
 */
export const pointAt = (element: Element, pointerType = 'mouse'): void => {
  element.dispatchEvent(new PointerEvent('pointerenter', { pointerType }));
};

/** Lets every promise already settled run what waits for it. */
export const settle = (): Promise<void> => new Promise(resolve => setTimeout(resolve));
