import { describe, expect, it } from 'vitest';

import { LANGUAGES } from '#constants';
import * as drawings from '#drawings';
import { translator } from '#helpers';
import type { Language } from '#models';

/** Every drawing of the barrel, so a new one is checked as soon as it exists. */
const DRAWINGS = Object.entries(drawings);

const draw = (drawing: (typeof DRAWINGS)[number][1], language: Language): string[] =>
  drawing === drawings.flagDrawing
    ? LANGUAGES.map(each => drawings.flagDrawing(each))
    : [Reflect.apply(drawing, undefined, [translator(language)]) as string];

/** Reads a drawing as XML, which is stricter than HTML: a tag left open is an error. */
const read = (drawing: string): Document =>
  new DOMParser().parseFromString(
    `<!DOCTYPE svg [<!ENTITY nbsp "&#160;">]>${drawing.trim().replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')}`,
    'image/svg+xml',
  );

it('The drawings are all there', () => {
  expect(DRAWINGS.length).toBeGreaterThanOrEqual(12);
});

describe.each(LANGUAGES)('Given the page in %s', language => {
  describe.each(DRAWINGS)('When it shows %s', (_, drawing) => {
    const [first = '', ...others] = draw(drawing, language);

    it('Then it is one well-formed SVG image, with its canvas', () => {
      for (const image of [first, ...others]) {
        const { documentElement } = read(image);

        expect(documentElement.querySelector('parsererror')?.textContent).toBeUndefined();
        expect(documentElement.localName).toBe('svg');
        expect(documentElement.getAttribute('viewBox')).toMatch(/^[\d.]+ [\d.]+ [\d.]+ [\d.]+$/);
      }
    });

    it('Then nothing in it is left without its value', () => {
      expect([first, ...others].join('')).not.toMatch(/undefined|NaN|null|Infinity|\$\{/);
    });

    it('Then a screen reader reads its name, or nothing', () => {
      for (const image of [first, ...others]) {
        const svg = read(image).documentElement;
        const silent = svg.getAttribute('aria-hidden') === 'true';
        const named = svg.getAttribute('role') === 'img' && Boolean(svg.getAttribute('aria-label')?.trim());
        // The spare part is a control: the drawing is silent, and the script names its knob.
        const control = svg.querySelector(':scope > [aria-hidden=true]') !== null && svg.querySelector('[data-label]');

        expect([silent, named, Boolean(control)].filter(Boolean)).toHaveLength(1);
      }
    });
  });
});
