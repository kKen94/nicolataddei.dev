import { copyFile, mkdir, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

import { type Metafile, build } from 'esbuild';

import { LANGUAGES, LANGUAGE_PATHS, SITEMAP_PATH } from '#constants';
import { translator } from '#helpers';
import type { PageAssets } from '#models';
import { renderPage, renderRobots, renderSitemap } from '#page';

import { BROWSERS, BUDGETS, ENTRY_POINTS, FONT, FONT_LICENSE, OUTPUT_FOLDER } from '../constants/build.constants.ts';

import { budgetProblems } from './budget.helper.ts';

/** Bundles the styles and the script, and copies the pictures and the font next to them. */
const bundle = async (folder: string): Promise<Metafile> => {
  const { metafile } = await build({
    entryPoints: Object.values(ENTRY_POINTS),
    outdir: folder,
    entryNames: 'assets/[name]-[hash]',
    assetNames: 'assets/[name]-[hash]',
    loader: { '.woff2': 'file', '.webp': 'copy', '.jpg': 'copy', '.png': 'copy', '.svg': 'copy' },
    bundle: true,
    format: 'esm',
    minify: true,
    metafile: true,
    target: BROWSERS,
    logLevel: 'warning',
  });
  return metafile;
};

/**
 * The address on the site of the file that came out of a source.
 *
 * @param metafile What esbuild says about a build.
 * @param source The source, from the root of the repository.
 * @param folder Where the build wrote.
 * @returns The address, such as `/assets/main-5S6EAHVA.css`.
 * @throws When the build has nothing from that source, such as a font the styles no longer ask for.
 */
export const addressOf = ({ outputs }: Metafile, source: string, folder: string): string => {
  const found = Object.entries(outputs).find(([, { inputs, entryPoint }]) =>
    entryPoint ? entryPoint === source : source in inputs,
  );
  if (!found) {
    throw new Error(`Nothing came out of ${source}`);
  }
  return `/${relative(resolve(folder), resolve(found[0]))}`;
};

const writePages = async (folder: string, assets: PageAssets): Promise<void> => {
  for (const language of LANGUAGES) {
    const path = join(folder, LANGUAGE_PATHS[language]);
    await mkdir(path, { recursive: true });
    await writeFile(join(path, 'index.html'), renderPage({ language, t: translator(language), assets }));
  }
  await writeFile(join(folder, 'robots.txt'), renderRobots());
  await writeFile(join(folder, SITEMAP_PATH), renderSitemap());
};

const readSizes = async (folder: string): Promise<Map<string, number>> => {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  const files = entries.filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name));
  return new Map(
    await Promise.all(files.sort().map(async file => [relative(folder, file), (await stat(file)).size] as const)),
  );
};

/**
 * Builds the whole site: one page for each language and the files they ask for.
 *
 * @param folder Where to write it; whatever was there is deleted first.
 * @param budgets The most each kind of file can weigh, in bytes.
 * @returns The bytes of each file, by its path in the folder.
 * @throws When a kind of file weighs more than its budget.
 */
export const buildSite = async (
  folder: string = OUTPUT_FOLDER,
  budgets: Readonly<Record<string, number>> = BUDGETS,
): Promise<Map<string, number>> => {
  await rm(folder, { recursive: true, force: true });
  const metafile = await bundle(folder);
  await writePages(folder, {
    styles: addressOf(metafile, ENTRY_POINTS.styles, folder),
    script: addressOf(metafile, ENTRY_POINTS.script, folder),
    icon: addressOf(metafile, ENTRY_POINTS.icon, folder),
    iconPicture: addressOf(metafile, ENTRY_POINTS.iconPicture, folder),
    portrait: addressOf(metafile, ENTRY_POINTS.portrait, folder),
    preview: addressOf(metafile, ENTRY_POINTS.preview, folder),
    font: addressOf(metafile, FONT, folder),
  });
  await copyFile(FONT_LICENSE, join(folder, 'assets', 'mona-sans-license.txt'));

  const sizes = await readSizes(folder);
  const problems = budgetProblems(sizes, budgets);
  if (problems.length > 0) {
    throw new Error(`The build is over its budgets (scripts/constants/build.constants.ts):\n${problems.join('\n')}`);
  }
  return sizes;
};
