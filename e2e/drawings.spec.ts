import type { Page } from '@playwright/test';

import { PROBLEMS, TEXTS } from '#constants';

import { expect, test } from './fixtures.ts';

/** How many movements of the main drawing are under way. */
const moving = (page: Page): Promise<number> =>
  page
    .locator('.map')
    .evaluate(map => map.getAnimations({ subtree: true }).filter(({ playState }) => playState === 'running').length);

test.describe('Given the drawing of the systems', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#systems');
  });

  test('When a problem is picked, then the drawing tells it, and nothing else', async ({ page }) => {
    for (const { name } of PROBLEMS) {
      const line = page.locator('.lab label').filter({ hasText: TEXTS.en[`lab.${name}`] });
      await line.click();

      await expect(line.getByRole('radio')).toBeChecked();
      await expect(page.locator(`.story.${name}`)).toBeVisible();
      await expect(page.locator('.story:visible')).toHaveCount(1);
      expect(await moving(page)).toBeGreaterThan(0);
    }
  });

  test('When the arrows move through the list, then each problem is picked in turn', async ({ page }) => {
    await page.getByRole('radio').first().focus();
    for (const { name } of PROBLEMS.slice(1)) {
      await page.keyboard.press('ArrowDown');

      await expect(page.locator(`.lab input[value="${name}"]`)).toBeChecked();
    }
  });

  test('When the mouse rests on a problem, then it is picked without a click', async ({ page, isMobile }) => {
    test.skip(isMobile, 'a finger has no place to rest without touching');
    await page.getByText(TEXTS.en['lab.copies']).hover();

    await expect(page.getByRole('radio', { name: TEXTS.en['lab.copies'] })).toBeChecked();
  });
});

test.describe('Given the drawing of the spare part', () => {
  // A page that scrolls smoothly would move the piece away from the pointer.
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('When the small end moves with the arrows, then the measure follows', async ({ page }) => {
    const knob = page.getByRole('slider');
    await knob.press('ArrowRight');
    const from = Number(await knob.getAttribute('aria-valuenow'));
    await knob.press('ArrowRight');

    await expect(knob).not.toHaveAttribute('aria-valuenow', String(from));
    await expect(page.locator('.part .value')).toHaveText((await knob.getAttribute('aria-valuenow')) ?? '');
  });

  test('When the small end is dragged, then the outline and the measure follow the pointer', async ({ page }) => {
    const knob = page.getByRole('slider');
    await knob.press('ArrowRight');
    const [outline, from] = [page.locator('.part .outline'), Number(await knob.getAttribute('aria-valuenow'))];
    const before = await outline.getAttribute('d');
    const box = await page.locator('.knob .halo').boundingBox();
    const [x, y] = [(box?.x ?? 0) + (box?.width ?? 0) / 2, (box?.y ?? 0) + (box?.height ?? 0) / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 30, y, { steps: 5 });
    await page.mouse.up();

    expect(Number(await knob.getAttribute('aria-valuenow'))).toBeLessThan(from);
    expect(await outline.getAttribute('d')).not.toBe(before);
    // On a phone the finger moves the piece, not the page.
    await expect(knob).toHaveCSS('touch-action', 'none');
  });

  test('When somebody touches the sheet, then the small end goes there without dragging', async ({
    page,
    isMobile,
  }) => {
    const sheet = page.locator('.part');
    await sheet.scrollIntoViewIfNeeded();
    const box = await sheet.boundingBox();
    const position = { x: (box?.width ?? 0) * 0.65, y: (box?.height ?? 0) * 0.7 };
    await (isMobile ? sheet.tap({ position }) : sheet.click({ position }));

    const halo = await page.locator('.knob .halo').boundingBox();
    const across = (halo?.x ?? 0) + (halo?.width ?? 0) / 2 - (box?.x ?? 0) - position.x;
    const down = (halo?.y ?? 0) + (halo?.height ?? 0) / 2 - (box?.y ?? 0) - position.y;
    // A finger is wide: the browser may move its touch a little, onto what is nearest.
    expect(Math.hypot(across, down)).toBeLessThan(isMobile ? 15 : 1.5);
  });
});
