import type { Page } from '@playwright/test';

import { LANGUAGES, MENU_SECTIONS, TEXTS } from '#constants';

import { expect, test } from './fixtures.ts';

const PATHS = { en: '/', it: '/it/' } as const;

const TITLES = {
  en: 'Nicola Taddei | Software architect and engineer',
  it: 'Nicola Taddei | Software architect & engineer',
} as const;

/** Narrow phones to wide screens, with the widths where the layout changes in between. */
const WIDTHS = [320, 390, 700, 760, 1000, 1200, 1440, 1920];

/** Where the title of a section is on the screen, and where the menu ends: a title under the menu cannot be read. */
const titlePlace = (page: Page, section: string): Promise<{ title: number; menu: number }> =>
  page.evaluate(
    id => ({
      title: document.querySelector(`#${id} h2`)?.getBoundingClientRect().top ?? Number.NaN,
      menu: document.querySelector('header')?.getBoundingClientRect().bottom ?? Number.NaN,
    }),
    section,
  );

test.describe('Given a visitor who opens the page', () => {
  for (const language of LANGUAGES) {
    test(`Then it is ready to read in ${language}, with its font, its picture and its script @smoke`, async ({
      page,
    }) => {
      await page.goto(PATHS[language]);

      await expect(page).toHaveTitle(TITLES[language]);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nicola Taddei');
      // The font in use: `fonts.check` would also say yes to a name it has never heard of.
      await expect
        .poll(() => page.evaluate(() => [...document.fonts].map(({ family, status }) => `${family} ${status}`)))
        .toEqual([expect.stringMatching(/^"?Mona Sans"? loaded$/)]);
      await expect
        .poll(() => page.locator('.photo img').evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBe(950);
      await expect(page.locator('.clock time')).toHaveText(/^\d{2}:\d{2}$/);
    });

    test(`Then nothing in ${language} is wider than the screen, whatever the screen`, async ({ page }) => {
      await page.goto(PATHS[language]);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        const wider = await page.evaluate(() => {
          const screen = document.documentElement.clientWidth;
          return [...document.querySelectorAll('main :not(svg *), footer')]
            .filter(element => {
              const { left, right } = element.getBoundingClientRect();
              return right > screen + 0.5 || left < -0.5;
            })
            .map(({ localName, className }) => `${localName}.${className}`);
        });

        expect(wider, `at ${width} pixels`).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `at ${width} pixels`).toBe(width);
      }
    });
  }

  test('Then the browser takes nothing that is not a file of the site', async ({ page, complaints }) => {
    await page.goto('/');
    await page.evaluate(() => {
      const style = document.createElement('style');
      style.textContent = 'body { display: none }';
      document.head.append(style);
    });

    await expect.poll(() => complaints.join('\n')).toContain('The security policy stopped inline');
    await expect(page.locator('body')).toBeVisible();
    // A closed page has nothing more to say: these complaints were wanted.
    await page.close();
    complaints.length = 0;
  });

  test('Then the flag leads to the page in the other language, and back', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Italiano' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'it');
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('Then every drawing appears by the time it is in the middle of the screen', async ({ page }) => {
    await page.goto('/');
    const tiles = await page.locator('[data-play]').all();

    expect(tiles.length).toBeGreaterThan(20);
    for (const tile of tiles) {
      await tile.evaluate(element => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(tile).toHaveClass(/\bseen\b/);
      await expect(tile).toHaveCSS('opacity', '1');
    }
  });
});

test.describe('Given a visitor in the middle of the page', () => {
  test('When they reach the menu from the keyboard, then the page stays still until they choose', async ({ page }) => {
    // Without a smooth scroll a jump is over at once, so there is nothing to wait for before looking.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#projects');
    const before = await page.evaluate(() => scrollY);

    await page.getByRole('navigation').getByRole('link', { name: TEXTS.en['menu.experience'] }).focus();

    expect(before).toBeGreaterThan(1000);
    expect(await page.evaluate(() => scrollY)).toBe(before);
  });

  test('When they go back to the top, then they see the start of the page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on a phone the menu leaves the logo out');
    await page.goto('/#projects');
    await page.getByRole('link', { name: TEXTS.en['menu.top'] }).press('Enter');

    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  });

  // Each choice comes while the page may still be moving to the one before.
  test('When they choose a section, then its title is on the screen, under the menu', async ({ page }) => {
    await page.goto('/#projects');
    for (const section of MENU_SECTIONS) {
      await page
        .getByRole('navigation')
        .getByRole('link', { name: TEXTS.en[`menu.${section}`] })
        .press('Enter');

      await expect(page.locator(`#${section} h2`)).toBeInViewport({ ratio: 1 });
      await expect
        .poll(async () => {
          const { title, menu } = await titlePlace(page, section);
          return title >= menu;
        })
        .toBe(true);
    }
  });

  test('When they change language, then they find themselves in the same section', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on a phone the flag stays at the top of the page');
    await page.goto('/#skills');
    // The title comes in from below while the page is still on its way, and the section being read is the one before.
    await expect.poll(async () => (await titlePlace(page, 'skills')).title).toBeLessThan(200);

    await page.getByRole('link', { name: 'Italiano' }).click();

    await expect(page).toHaveURL(/\/it\/#skills$/);
    await expect(page.locator('#skills h2')).toBeInViewport();
    await expect(page.locator('#skills h2')).toHaveText(TEXTS.it['skills.title'].replace(/<[^>]+>/g, ''));
  });
});

test.describe('Given a visitor who asked for less motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('Then nothing moves, and every drawing is already complete', async ({ page }) => {
    await page.goto('/');
    await page.getByText(TEXTS.en['lab.crowd']).click();

    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    for (const tile of await page.locator('[data-play]').all()) {
      await expect(tile).toHaveCSS('opacity', '1');
    }
  });
});

test.describe('Given a browser without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('Then the page is all there, and its problems can still be picked', async ({ page }) => {
    await page.goto('/');

    // By tag: a search by role leaves out what is hidden, which is what this test looks for.
    const titles = await page.locator('h1, h2, h3').all();
    expect(titles.length).toBeGreaterThan(20);
    for (const title of titles) {
      await expect(title).toBeVisible();
    }
    await expect(page.locator('.tower .length')).toHaveText(TEXTS.en['tower.length']);
    await expect(page.locator('.clock')).toBeHidden();
    await page.getByText(TEXTS.en['lab.stop']).click();
    await expect(page.getByRole('radio', { name: TEXTS.en['lab.stop'] })).toBeChecked();
  });
});
