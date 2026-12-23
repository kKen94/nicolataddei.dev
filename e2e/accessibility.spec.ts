import AxeBuilder from '@axe-core/playwright';

import { LANGUAGES } from '#constants';

import { expect, test } from './fixtures.ts';
import { unreadableTexts } from './reading.ts';

// At rest every text is on the screen: a check halfway through an animation would measure colours that nobody reads.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

test.describe('Given the page as axe reads it', () => {
  for (const language of LANGUAGES) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`Then it finds nothing wrong in ${language}, on a ${colorScheme} screen`, async ({ page }) => {
        await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
        await page.goto(language === 'en' ? '/' : `/${language}/`);

        const { violations, passes } = await new AxeBuilder({ page })
          .options({ rules: { 'target-size': { enabled: true } } })
          .analyze();

        expect(passes.length).toBeGreaterThan(20);
        expect(
          violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).join(', ')}`),
        ).toEqual([]);
      });
    }
  }
});

test.describe('Given a reader who needs the text to look different', () => {
  for (const language of LANGUAGES) {
    const path = language === 'en' ? '/' : `/${language}/`;

    test(`When letters twice as large are chosen in the browser, then all can be read in ${language}`, async ({
      page,
      browserName,
    }) => {
      test.skip(browserName !== 'chromium', 'only Chrome lets a test choose the size');
      await page.goto(path);
      const text = page.locator('.title p').last();
      const size = (): Promise<number> => text.evaluate(element => parseFloat(getComputedStyle(element).fontSize));
      const before = await size();

      const browser = await page.context().newCDPSession(page);
      await browser.send('Page.setFontSizes', { fontSizes: { standard: 32 } });
      await page.reload();

      expect(await size()).toBeGreaterThan(before * 1.8);
      expect(await unreadableTexts(page)).toEqual([]);
    });

    // The spaces of the success criterion 1.4.12 of the WCAG, the guidelines on accessibility.
    test(`When letters, words and lines are set further apart, then all can be read in ${language}`, async ({
      page,
    }) => {
      await page.goto(path);
      await page.evaluate(() => {
        for (const element of document.querySelectorAll<HTMLElement>('body, body :not(svg, svg *)')) {
          element.style.setProperty('line-height', '1.5', 'important');
          element.style.setProperty('letter-spacing', '0.12em', 'important');
          element.style.setProperty('word-spacing', '0.16em', 'important');
          if (element.localName === 'p') {
            element.style.setProperty('margin-bottom', '2em', 'important');
          }
        }
      });

      expect(await unreadableTexts(page)).toEqual([]);
    });
  }

  test('When high contrast is on, then the menu hides the page, the map keeps its night and the problem picked stands out', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'webkit', 'Safari has no such mode');
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' });
    await page.goto('/');
    const style = (selector: string, property: string): Promise<string> =>
      page
        .locator(selector)
        .first()
        .evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
    const menu = await style('.beam', 'background-color');

    // Without an alpha it hides what passes behind it. It is also the colour this mode gives to every other background,
    // so what has the same one cannot be seen.
    expect(menu).toMatch(/^rgb\(/);
    expect(await style('.lab input:checked', 'background-color')).not.toBe(menu);
    // The words of the map are light: behind them it keeps a dark background, which this mode would take away.
    expect(await style('.map', 'background-color')).not.toBe(menu);
    expect(await style('.map', 'forced-color-adjust')).toBe('none');
  });
});
