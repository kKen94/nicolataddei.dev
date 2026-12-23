import { describe, expect, it } from 'vitest';

import { pageAddress } from '#helpers';

describe('Given the addresses of the pages', () => {
  it.each([
    ['en', 'https://nicolataddei.dev/'],
    ['it', 'https://nicolataddei.dev/it/'],
  ] as const)('Then the page in %s is at %s', (language, address) => {
    expect(pageAddress(language)).toBe(address);
  });
});
