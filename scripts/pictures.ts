import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { type Browser, chromium } from '@playwright/test';

import { ICON_SIZE, PREVIEW_SIZE } from '#constants';

import { ENTRY_POINTS, PREVIEW_QUALITY, PREVIEW_SCREEN } from './constants/build.constants.ts';
import { serveSite } from './helpers/server.helper.ts';
import { buildSite } from './helpers/site.helper.ts';

/** The icon as a picture. It is full to the edges, because who shows it rounds the corners its own way. */
const takeIcon = async (browser: Browser): Promise<void> => {
  const icon = await readFile(ENTRY_POINTS.icon, 'utf8');
  const page = await browser.newPage({ viewport: ICON_SIZE });
  await page.goto(`data:image/svg+xml,${encodeURIComponent(icon.replace(/ rx="\d+"/, ''))}`);
  await page.screenshot({ path: ENTRY_POINTS.iconPicture });
};

/** The picture that a link to the page shows: the first screen in English. */
const takePreview = async (browser: Browser, address: string): Promise<void> => {
  const page = await browser.newPage({
    viewport: PREVIEW_SCREEN,
    deviceScaleFactor: PREVIEW_SIZE.width / PREVIEW_SCREEN.width,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const missing: string[] = [];
  page.on('response', response => {
    if (!response.ok()) {
      missing.push(response.url());
    }
  });
  await page.goto(address, { waitUntil: 'networkidle' });
  if (missing.length > 0) {
    throw new Error(`The page is not complete, so there is no picture of it. Missing: ${missing.join(', ')}`);
  }
  // How long the job has lasted stays out of the picture: it would be wrong a month later.
  await page.locator('.length').evaluateAll(lengths => {
    for (const length of lengths) {
      length.setAttribute('style', 'visibility: hidden');
    }
  });
  await page.screenshot({ path: ENTRY_POINTS.preview, type: 'jpeg', quality: PREVIEW_QUALITY });
};

/** Takes again the two pictures that are made from the rest, with the Chrome of this machine. */
const browser = await chromium.launch({ channel: 'chrome' });
// Not in `dist`: with `npm start` open, the new icon would make it build there at the same time.
const folder = await mkdtemp(join(tmpdir(), 'pictures-'));
try {
  await takeIcon(browser);
  await buildSite(folder);
  const site = await serveSite(0, folder);
  await takePreview(browser, site.address);
  await site.stop();
} finally {
  await browser.close();
  await rm(folder, { recursive: true });
}
