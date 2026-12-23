import { describe, expect, it } from 'vitest';

import { artwork, circle, rectangle, repeat } from '#helpers';

describe('Given the shapes the drawings are made of', () => {
  it('Then repeat draws each piece from its number, which starts at 0', () => {
    expect(repeat(3, n => `<i>${n}</i>`)).toEqual(['<i>0</i>', '<i>1</i>', '<i>2</i>']);
  });

  it('Then a rectangle has its tone, its place, its size and its corners', () => {
    expect(rectangle('t', 1, 2, 30, 40, 5)).toBe('<rect class="t" x="1" y="2" width="30" height="40" rx="5"/>');
  });

  it('Then a circle has its tone, its centre and its radius', () => {
    expect(circle('g', 10, 20, 3)).toBe('<circle class="g" cx="10" cy="20" r="3"/>');
  });

  it('Then an illustration without a label is decoration, silent for a screen reader', () => {
    expect(artwork({ name: 'week', width: 300, height: 200 }, '<g/>')).toBe(
      '<svg class="art week" viewBox="0 0 300 200" aria-hidden="true"><g/></svg>',
    );
  });

  it('Then an illustration with a label is an image with a name', () => {
    expect(artwork({ name: 'glide', width: 300, height: 200, label: 'Five faces', align: 'xMidYMax' }, '')).toBe(
      '<svg class="art glide" viewBox="0 0 300 200" preserveAspectRatio="xMidYMax" role="img" aria-label="Five faces"></svg>',
    );
  });
});
