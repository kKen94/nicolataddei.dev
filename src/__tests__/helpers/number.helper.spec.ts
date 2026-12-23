import { describe, expect, it } from 'vitest';

import { compactNumber, fixedNumber } from '#helpers';

describe('Given a number of a drawing', () => {
  it.each([
    [0.1 + 0.2, '0.3'],
    [112, '112'],
    [-34.5, '-34.5'],
    [123.456789, '123.457'],
  ])('Then compactNumber writes %d as %s', (value, text) => {
    expect(compactNumber(value)).toBe(text);
  });

  it.each([
    [2, 1, '2.0'],
    [2.345, 2, '2.35'],
    [-7.25, 1, '-7.3'],
    [-0.04, 1, '0.0'],
  ])('Then fixedNumber writes %d with %d decimals as %s', (value, decimals, text) => {
    expect(fixedNumber(value, decimals)).toBe(text);
  });
});
