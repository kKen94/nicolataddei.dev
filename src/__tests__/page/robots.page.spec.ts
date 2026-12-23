import { describe, expect, it } from 'vitest';

import { renderRobots } from '#page';

describe('Given what a crawler reads first', () => {
  it('Then it may read everything, and finds the list of the pages', () => {
    expect(renderRobots()).toBe('User-agent: *\nAllow: /\n\nSitemap: https://nicolataddei.com/sitemap.xml\n');
  });
});
