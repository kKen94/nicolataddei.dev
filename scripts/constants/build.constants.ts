/** The files esbuild starts from. Each one comes out in `dist/assets`, with the hash of its content in the name. */
export const ENTRY_POINTS = {
  styles: 'src/styles/main.css',
  script: 'src/client/main.ts',
  icon: 'src/assets/icon.svg',
  iconPicture: 'src/assets/icon.png',
  portrait: 'src/assets/portrait.webp',
  preview: 'src/assets/preview.jpg',
} as const;

/** The font the styles ask for, which the page asks for too, before the browser has read the styles. */
export const FONT = 'node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-standard-normal.woff2';

/** The license of the font asks to go with every copy of it. */
export const FONT_LICENSE = 'node_modules/@fontsource-variable/mona-sans/LICENSE';

/** The oldest browsers the page looks right in: the first ones with `light-dark()` and `:has()` (ADR 0002). */
export const BROWSERS = ['chrome123', 'firefox121', 'safari17.5'];

/** The build writes here, and starts by emptying it. */
export const OUTPUT_FOLDER = 'dist';

/**
 * The most a kind of file can weigh, in bytes, all its files together. A ceiling a little above what the page weighs:
 * a build that goes over it fails, and whoever raises it says why in the commit.
 */
export const BUDGETS = {
  '.html': 130_000,
  '.css': 34_000,
  '.js': 9_000,
  '.woff2': 105_000,
  '.webp': 140_000,
  '.jpg': 200_000,
  '.png': 5_000,
  '.svg': 1_000,
  '.txt': 5_000,
  '.xml': 1_000,
} as const;

/** Where the site is served while working on it: this machine only. */
export const HOST = '127.0.0.1';
export const PORT = 4320;

/** Where the end-to-end tests find the build: another port, so `npm start` can stay open. */
export const TEST_PORT = 4330;

/** The screen the preview picture is taken on: at this width the whole first screen fits its shape. */
export const PREVIEW_SCREEN = { width: 1440, height: 756 } as const;

/** The quality of the preview picture, from 0 to 100. */
export const PREVIEW_QUALITY = 85;
