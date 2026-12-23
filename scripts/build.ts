import { buildSite } from './helpers/site.helper.ts';

/** Builds the site and says what came out. */
for (const [file, size] of await buildSite()) {
  process.stdout.write(`${size.toLocaleString('en').padStart(10)}  ${file}\n`);
}
