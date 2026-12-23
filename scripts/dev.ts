import { PORT } from './constants/build.constants.ts';
import { serveSite } from './helpers/server.helper.ts';
import { buildSite } from './helpers/site.helper.ts';

/** Builds the site and serves it. `npm start` runs it again at every change. */
await buildSite();
const { address, stop } = await serveSite(PORT);
// At a change Node ends this process and starts another one, which needs the port: it is given back first.
process.once('SIGTERM', () => void stop().then(() => process.exit()));
process.stdout.write(`The site is at ${address}\n`);
