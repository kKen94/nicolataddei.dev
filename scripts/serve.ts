import { TEST_PORT } from './constants/build.constants.ts';
import { serveSite } from './helpers/server.helper.ts';

/** Serves the last build as it is, without building it again: the end-to-end tests start it (playwright.config.ts). */
const { address } = await serveSite(TEST_PORT);
process.stdout.write(`The build is at ${address}\n`);
