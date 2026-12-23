import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

/** The repository root, found from this file, so a run from any folder reads the same files. */
const ROOT = resolve(import.meta.dirname, '../../..');

/** What is not written by hand, at any depth: what is installed, what a tool writes, and git's own folder. */
const NOT_OURS = new Set([
  '.git',
  'coverage',
  'dist',
  'node_modules',
  'package-lock.json',
  'playwright-report',
  'test-results',
]);

/**
 * Every file under a folder, at any depth, as paths relative to the repository root.
 *
 * Fails when the folder is missing or empty: a rule that reads nothing would pass without checking anything.
 *
 * @param folder The folder to read, relative to the repository root; the whole repository by default.
 * @returns The files, sorted.
 */
export const requireFiles = (folder = '.'): string[] => {
  const start = join(ROOT, folder);
  if (!existsSync(start)) {
    throw new Error(`The folder ${folder} does not exist: the rule would check nothing.`);
  }
  const walk = (path: string): string[] =>
    statSync(path).isDirectory()
      ? readdirSync(path)
          .filter(entry => !NOT_OURS.has(entry))
          .flatMap(entry => walk(join(path, entry)))
      : [path];
  const files = walk(start).map(path => relative(ROOT, path));
  if (files.length === 0) {
    throw new Error(`The folder ${folder} is empty: the rule would check nothing.`);
  }
  return files.sort();
};

/**
 * Reads a file of the repository.
 *
 * @param path The file, relative to the repository root.
 * @returns Its text.
 */
export const readSource = (path: string): string => readFileSync(join(ROOT, path), 'utf8');

/**
 * Where a relative path of a file points.
 *
 * @param file The file, relative to the repository root.
 * @param path The path written in it, such as `../texts/en.json`.
 * @returns The target, relative to the repository root.
 */
export const resolveFrom = (file: string, path: string): string =>
  relative(ROOT, resolve(join(ROOT, dirname(file)), path));

/**
 * Whether the repository has a file or a folder.
 *
 * @param path The path, relative to the repository root.
 * @returns Whether it is there.
 */
export const exists = (path: string): boolean => existsSync(join(ROOT, path));
